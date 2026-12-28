import { redirect } from '@sveltejs/kit';
import {
	forgetPayment,
	isOrderCode,
	rememberedPayment,
	syncPayment
} from '#lib/server/barion-payment.ts';
import { releaseUnplacedOrder } from '#lib/server/order-lock.ts';

export async function load({ url }) {
	const orderCode = url.searchParams.get('orderCode');
	const paymentId = url.searchParams.get('paymentId');
	if (!isOrderCode(orderCode) || !paymentId) redirect(303, '/checkout');

	const { status, message } = await syncPayment({ orderCode, paymentId });

	if (status === 'paid') {
		if (rememberedPayment()?.orderCode === orderCode) forgetPayment();
		redirect(303, `/order/${orderCode}`);
	}
	// /checkout unlocks the order. With a message the customer may well have paid: they have to
	// read it here, and must not be invited to pay again.
	if (status === 'failed' && !message) redirect(303, '/checkout?payment_failed=1');

	return {
		pending: status === 'processing' || status === 'not-paid-yet',
		unlocked: status === 'not-placed' && (await releaseUnplacedOrder({ orderCode, paymentId })),
		message,
		orderCode
	};
}
