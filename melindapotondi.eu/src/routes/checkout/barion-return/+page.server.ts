import { redirect } from '@sveltejs/kit';
import { OrderPaymentsQuery } from '#lib/server/checkout.graphql.ts';
import { shop, VendureError } from '#lib/server/vendure.ts';

// Barion sends customers here with ?orderCode=…&paymentId=…, and calls Vendure back separately.
// Vendure settles the payment on that callback, which can arrive after the customer.
export async function load({ url }) {
	const orderCode = url.searchParams.get('orderCode');
	if (!orderCode) return { waiting: false, orderCode, message: 'Hiányzik a rendelésszám.' };

	const state = await getPaymentState(orderCode, url.searchParams.get('paymentId'));

	if (state === 'Settled') redirect(303, `/order/${encodeURIComponent(orderCode)}`);
	if (state === 'Declined' || state === 'Error') {
		return { waiting: false, orderCode, message: 'A fizetést elutasították, vagy nem sikerült.' };
	}
	if (state === 'unreachable') {
		return { waiting: false, orderCode, message: 'Nem tudtuk lekérdezni a fizetés állapotát.' };
	}
	return { waiting: true, orderCode, message: null };
}

/** The state of the payment Barion names, or of the order's last one. Undefined if there is none. */
async function getPaymentState(orderCode: string, paymentId: string | null) {
	try {
		const { orderByCode } = await shop(OrderPaymentsQuery, { code: orderCode });
		const payments = orderByCode?.payments?.filter(({ method }) => method === 'barion') ?? [];
		const payment = payments.find(({ transactionId }) => transactionId === paymentId);
		return (payment ?? payments.at(-1))?.state;
	} catch (error) {
		// Vendure answers with an error while it does not know the order, so that is worth a retry
		if (error instanceof VendureError) return undefined;
		console.error('Could not check the payment:', error);
		return 'unreachable';
	}
}
