import { redirect } from '@sveltejs/kit';
import {
	forgetPayment,
	rememberedPayment,
	returnUrl,
	syncPayment,
	type BarionPayment
} from './barion-payment.ts';
import { CartQuery, TransitionOrderMutation } from './cart.graphql.ts';
import { errorMessage, hasSession, shop } from './vendure.ts';

/** Vendure refuses cart changes in this state: the customer is at Barion. */
export const LOCKED_STATE = 'ArrangingPayment';

/** Locks the cart for payment. Returns a message for the customer when Vendure refuses. */
export async function lockOrder() {
	const { transitionOrderToState: result } = await shop(TransitionOrderMutation, {
		state: LOCKED_STATE
	});
	if (result?.__typename === 'Order') return null;
	console.error('Could not lock the order:', result);
	return result ? errorMessage(result) : 'A kosarad időközben kiürült.';
}

/**
 * For customers who come back from Barion in any other way than its return page: makes a locked
 * order editable again, unless it has been paid or may have been. Then it redirects.
 * A message is Vendure's explanation of a failed payment, and has to be shown.
 */
export async function reopenOrder(): Promise<{ unlocked: boolean; message?: string | null }> {
	if (!hasSession()) return { unlocked: false };
	const { activeOrder } = await shop(CartQuery);

	let message: string | null | undefined;
	const payment = rememberedPayment();
	if (payment && payment.orderCode !== activeOrder?.code) {
		// That order has been placed since
		forgetPayment();
	} else if (payment) {
		// Also when the order is unlocked: it could have been paid in another tab after that
		const result = await syncPayment(payment);
		if (result.status === 'paid') {
			forgetPayment();
			redirect(303, `/order/${payment.orderCode}`);
		}
		if (result.status === 'processing' || result.status === 'not-placed') {
			redirect(303, returnUrl(payment));
		}
		if (result.status === 'failed') {
			forgetPayment();
			message = result.message;
		}
	}

	if (activeOrder?.state !== LOCKED_STATE) return { unlocked: false, message };
	await unlockOrder();
	return { unlocked: true, message };
}

/**
 * For a payment that was made but could not place its order. The customer is told so once, and can
 * use the shop again after that. Returns true when there was a lock to remove.
 */
export async function releaseUnplacedOrder({ orderCode, paymentId }: BarionPayment) {
	const remembered = rememberedPayment();
	if (remembered?.orderCode === orderCode) {
		// Another payment for this order may still be in progress
		if (plainId(remembered.paymentId) !== plainId(paymentId)) return false;
		forgetPayment();
	}
	if (!hasSession()) return false;
	const { activeOrder } = await shop(CartQuery);
	if (activeOrder?.code !== orderCode || activeOrder.state !== LOCKED_STATE) return false;
	await unlockOrder();
	return true;
}

/** Barion ids are the same with and without hyphens. */
function plainId(paymentId: string) {
	return paymentId.replaceAll('-', '').toLowerCase();
}

/** Removes the lock without asking about payments. */
export async function unlockOrder() {
	const { transitionOrderToState: result } = await shop(TransitionOrderMutation, {
		state: 'AddingItems'
	});
	if (result?.__typename !== 'Order') {
		throw new Error(`Could not unlock the order: ${JSON.stringify(result)}`);
	}
}
