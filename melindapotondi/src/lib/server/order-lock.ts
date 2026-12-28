import { CartQuery, TransitionOrderMutation } from './cart.graphql.ts';
import { errorMessage, hasSession, shop } from './vendure.ts';

/** Vendure refuses cart changes in this state: the customer is at Barion. */
export const LOCKED_STATE = 'ArrangingPayment';

/** Locks the cart for payment. Returns a message for the customer when Vendure refuses. */
export async function lockOrder() {
	const { transitionOrderToState: result } = await shop(TransitionOrderMutation, {
		state: LOCKED_STATE
	});
	if (result?.__typename === 'Order') return null;
	console.error('Could not lock the order:', result);
	return result ? errorMessage(result) : 'A kosarad időközben kiürült.';
}

/**
 * For the pages a customer returns to without paying: makes a locked order editable again.
 * Returns true when there was a lock to remove.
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
