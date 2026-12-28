import { getRequestEvent } from '$app/server';
import { SyncBarionPaymentMutation } from './checkout.graphql.ts';
import { shop } from './vendure.ts';

const PAYMENT_COOKIE = 'barion_payment';
const PAYMENT_MAX_AGE = 60 * 60 * 24 * 7;

/** The customer has not paid yet in these states, they only opened (or left) Barion's page. */
const NOT_PAID_YET = ['Prepared', 'Started'];
const PAID_ORDER_STATES = [
	'PaymentSettled',
	'PartiallyShipped',
	'Shipped',
	'PartiallyDelivered',
	'Delivered'
];
const PAID_BUT_NOT_PLACED =
	'A fizetés megérkezett, de a rendelést nem tudtuk lezárni. Kérjük, ne fizess újra, hanem vedd fel velünk a kapcsolatot.';

export type BarionPayment = { orderCode: string; paymentId: string };

/** Vendure's order codes: 16 capital letters and digits. */
export function isOrderCode(text: string | null | undefined): text is string {
	return /^[A-Z0-9]{16}$/.test(text ?? '');
}

/** Remembers the payment a customer was sent to, in place of any earlier one. */
export function rememberPayment({ orderCode, paymentId }: BarionPayment) {
	getRequestEvent().cookies.set(PAYMENT_COOKIE, `${orderCode}.${paymentId}`, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: PAYMENT_MAX_AGE
	});
}

export function rememberedPayment(): BarionPayment | null {
	const [orderCode, paymentId] = getRequestEvent().cookies.get(PAYMENT_COOKIE)?.split('.') ?? [];
	return isOrderCode(orderCode) && paymentId ? { orderCode, paymentId } : null;
}

export function forgetPayment() {
	getRequestEvent().cookies.delete(PAYMENT_COOKIE, { path: '/' });
}

/** The page that waits for the result of a payment. Barion sends customers there too. */
export function returnUrl(payment: BarionPayment) {
	return `/checkout/barion-return?${new URLSearchParams(payment)}`;
}

type PaymentResult = {
	/**
	 * - `paid`: the order is placed
	 * - `failed`: not paid
	 * - `not-paid-yet`: the customer has not paid, but still could
	 * - `processing`: they may have paid, the result is not known yet
	 * - `not-placed`: paid, but the order did not go through. Never offer to pay again.
	 */
	status: 'paid' | 'failed' | 'not-paid-yet' | 'processing' | 'not-placed';
	/** For the customer. It has to be shown whenever it is set. */
	message?: string | null;
};

/** Asks Vendure, which asks Barion, what became of a payment. A successful one places the order. */
export async function syncPayment(payment: BarionPayment): Promise<PaymentResult> {
	try {
		const { syncBarionPayment: result } = await shop(SyncBarionPaymentMutation, payment);
		const { message } = result;
		switch (result.status) {
			case 'SETTLED':
				return PAID_ORDER_STATES.includes(result.orderState ?? '')
					? { status: 'paid' }
					: { status: 'not-placed', message: message ?? PAID_BUT_NOT_PLACED };
			case 'FAILED':
				return result.barionStatus === 'Succeeded'
					? { status: 'not-placed', message: message ?? PAID_BUT_NOT_PLACED }
					: { status: 'failed', message };
			case 'PENDING':
				return NOT_PAID_YET.includes(result.barionStatus ?? '')
					? { status: 'not-paid-yet', message }
					: { status: 'processing', message };
		}
	} catch (error) {
		// Not knowing is not failing: the customer may have paid
		console.error('Could not sync the Barion payment:', error);
		return { status: 'processing' };
	}
}
