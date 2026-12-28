import * as v from 'valibot';
import { form, query } from '$app/server';
import {
	AddToCartMutation,
	AdjustCartLineMutation,
	CartQuery
} from '#lib/server/cart.graphql.ts';
import type { AddToCartMutation as AddToCartResult } from '#lib/server/gql/graphql.ts';
import { LOCKED_STATE } from '#lib/server/order-lock.ts';
import { errorMessage, hasSession, shop } from '#lib/server/vendure.ts';

/** The visitor's cart, or null when it is empty. */
export const getCart = query(async () => {
	if (!hasSession()) return null;
	const { activeOrder } = await shop(CartQuery);
	if (!activeOrder?.lines.length) return null;

	return {
		locked: activeOrder.state === LOCKED_STATE,
		totalQuantity: activeOrder.totalQuantity,
		subtotal: activeOrder.subTotalWithTax,
		lines: activeOrder.lines.map((line) => ({
			id: line.id,
			name: line.productVariant.name,
			slug: line.productVariant.product.slug,
			image: line.featuredAsset?.preview,
			quantity: line.quantity,
			unitPrice: line.unitPriceWithTax,
			price: line.linePriceWithTax
		}))
	};
});

/** Turns Vendure's answer to a cart change into something to show, and refreshes the cart. */
function cartResult(
	result: AddToCartResult['addItemToOrder'],
	shortStock: (available: number) => string
) {
	// Also after an error: Vendure applies as much as it can when stock is short
	void getCart().refresh();

	switch (result.__typename) {
		case 'Order':
			return { status: 'ok' as const };
		case 'OrderModificationError':
			return { status: 'locked' as const };
		case 'InsufficientStockError':
			if (result.quantityAvailable > 0) {
				return { status: 'error' as const, message: shortStock(result.quantityAvailable) };
			}
	}
	return { status: 'error' as const, message: errorMessage(result) };
}

export const addToCart = form(
	v.object({
		variantId: v.pipe(v.string(), v.nonEmpty()),
		quantity: v.pipe(
			v.number('Adj meg egy darabszámot.'),
			v.integer('Adj meg egy egész számot.'),
			v.minValue(1, 'Legalább 1 darabot válassz.')
		)
	}),
	async ({ variantId, quantity }) => {
		const { addItemToOrder } = await shop(AddToCartMutation, {
			productVariantId: variantId,
			quantity
		});
		return cartResult(
			addItemToOrder,
			(added) => `Nincs ennyi készleten, ${added} darabot tudtunk a kosárba tenni.`
		);
	}
);

/** Sets the quantity of a line; 0 removes it. */
export const updateCartLine = form(
	v.object({
		lineId: v.pipe(v.string(), v.nonEmpty()),
		quantity: v.pipe(v.number(), v.integer(), v.minValue(0))
	}),
	async ({ lineId, quantity }) => {
		const { adjustOrderLine } = await shop(AdjustCartLineMutation, {
			orderLineId: lineId,
			quantity
		});
		return cartResult(adjustOrderLine, (max) => `Csak ${max} darab van készleten.`);
	}
);
