import { CartQuery, TransitionOrderMutation } from './cart.graphql.ts';
import { hasSession, shop } from './vendure.ts';

/** Vendure refuses cart changes in this state. Starting a payment moves the order through it. */
export const LOCKED_STATE = 'ArrangingPayment';

/**
 * An active order is only left locked when its Barion payment failed to start. Makes it editable
 * again. Returns true when there was a lock to remove.
 */
export async function unlockOrder() {
	if (!hasSession()) return false;
	const { activeOrder } = await shop(CartQuery);
	if (activeOrder?.state !== LOCKED_STATE) return false;

	const { transitionOrderToState: result } = await shop(TransitionOrderMutation, {
		state: 'AddingItems'
	});
	if (result?.__typename !== 'Order') {
		throw new Error(`Could not unlock the order: ${JSON.stringify(result)}`);
	}
	return true;
}
