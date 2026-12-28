import { unlockOrder } from '#lib/server/order-lock.ts';

// A locked order here means the customer came back from Barion without paying
export async function load() {
	return { unlocked: await unlockOrder() };
}
