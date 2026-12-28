import { redirect } from '@sveltejs/kit';
import { SyncBarionPaymentMutation } from '#lib/server/checkout.graphql.ts';
import { shop } from '#lib/server/vendure.ts';

export async function load({ url }) {
	const orderCode = url.searchParams.get('orderCode');
	const paymentId = url.searchParams.get('paymentId');
	if (!orderCode || !paymentId) redirect(303, '/checkout');

	const result = await sync(orderCode, paymentId);

	if (result.status === 'SETTLED') redirect(303, `/order/${encodeURIComponent(result.orderCode)}`);
	// /checkout unlocks the order. With a message the customer may well have paid: they have to
	// read it here, and must not be invited to pay again.
	if (result.status === 'FAILED' && !result.message) redirect(303, '/checkout?payment_failed=1');

	return { pending: result.status === 'PENDING', message: result.message, orderCode };
}

async function sync(orderCode: string, paymentId: string) {
	try {
		const { syncBarionPayment } = await shop(SyncBarionPaymentMutation, { orderCode, paymentId });
		return syncBarionPayment;
	} catch (error) {
		// Not knowing is not failing: keep the customer on the page that asks again
		console.error('Could not sync the Barion payment:', error);
		return { status: 'PENDING' as const, orderCode, message: null };
	}
}
