import { unlockOrder } from '#lib/server/order-lock.ts';

// A locked order here means the customer came back from Barion without paying
export async function load({ url }) {
	return {
		unlocked: await unlockOrder(),
		paymentFailed: url.searchParams.has('payment_failed')
	};
}
