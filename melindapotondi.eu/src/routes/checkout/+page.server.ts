import { unlockOrder } from '#lib/server/order-lock.ts';

export async function load() {
	return { unlocked: await unlockOrder() };
}
