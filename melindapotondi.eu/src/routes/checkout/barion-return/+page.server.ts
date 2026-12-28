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
	return { waiting: true, orderCode, message: null };
}

/** The state of the payment Barion names, or of the order's last one. Undefined if not known yet. */
async function getPaymentState(orderCode: string, paymentId: string | null) {
	try {
		const { orderByCode } = await shop(OrderPaymentsQuery, { code: orderCode });
		const payments = orderByCode?.payments?.filter(({ method }) => method === 'barion') ?? [];
		const payment = payments.find(({ transactionId }) => transactionId === paymentId);
		return (payment ?? payments.at(-1))?.state;
	} catch (error) {
		// Says nothing about the payment, so the page keeps waiting. A VendureError is not worth a log:
		// Vendure also answers with one while the order is not placed.
		if (!(error instanceof VendureError)) console.error('Could not check the payment:', error);
		return undefined;
	}
}
