import { reopenOrder } from '#lib/server/order-lock.ts';

export async function load() {
	return await reopenOrder();
}
