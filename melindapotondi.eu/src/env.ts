import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	VENDURE_SHOP_API_URL: {
		description: 'Vendure shop API, called only from the SvelteKit server',
		schema: (value) => value || 'http://localhost:3000/shop-api'
	}
});
