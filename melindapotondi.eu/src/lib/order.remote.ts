import * as v from 'valibot';
import { error } from '@sveltejs/kit';
import { query } from '$app/server';
import { PlacedOrderQuery } from '#lib/server/checkout.graphql.ts';
import { shop, VendureError } from '#lib/server/vendure.ts';

export const getPlacedOrder = query(v.string(), async (code) => {
	try {
		const { orderByCode: order } = await shop(PlacedOrderQuery, { code });
		if (order) return order;
	} catch (e) {
		// Vendure answers FORBIDDEN for unknown codes too, so that codes cannot be guessed
		if (!(e instanceof VendureError && e.codes.includes('FORBIDDEN'))) throw e;
	}
	error(404, 'Ezt a rendelést nem találjuk.');
});
