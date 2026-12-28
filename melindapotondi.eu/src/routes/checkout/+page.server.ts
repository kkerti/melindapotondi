import { reopenOrder } from '#lib/server/order-lock.ts';

export async function load({ url }) {
	return {
		...(await reopenOrder()),
		paymentFailed: url.searchParams.has('payment_failed')
	};
}
