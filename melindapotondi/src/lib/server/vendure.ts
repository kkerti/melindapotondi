import type { Cookies } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';
import { VENDURE_SHOP_API_URL } from '$app/env/private';
import type { TypedDocumentString } from './gql/graphql';

const TOKEN_COOKIE = 'vendure_token';
const TOKEN_MAX_AGE = 60 * 60 * 24 * 365;

type VariablesArg<V> = V extends Record<string, never> ? [] : [variables: V];

/** The request reached no usable answer. `codes` holds Vendure's GraphQL error codes, e.g. FORBIDDEN. */
export class VendureError extends Error {
	constructor(
		message: string,
		readonly codes: string[]
	) {
		super(message);
	}
}

/** True once the visitor has a Vendure session, i.e. they may have an active order. */
export function hasSession() {
	return Boolean(getRequestEvent().cookies.get(TOKEN_COOKIE));
}

/** The `Set-Cookie` header that ends the visitor's session. */
export function expiredTokenCookie(cookies: Cookies) {
	return cookies.serialize(TOKEN_COOKIE, '', { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 0 });
}

/**
 * Runs one operation against the Vendure shop API, as the current visitor.
 * Throws on network and GraphQL errors. Vendure `ErrorResult`s are part of the typed result:
 * select `__typename` and `errorCode`, and turn them into text with `errorMessage()`.
 */
export async function shop<TResult, TVariables>(
	document: TypedDocumentString<TResult, TVariables>,
	...[variables]: VariablesArg<TVariables>
): Promise<TResult> {
	const { cookies, locals } = getRequestEvent();
	const query = document.toString();
	const token = cookies.get(TOKEN_COOKIE);

	const response = await fetch(VENDURE_SHOP_API_URL, {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			...(token && { authorization: `Bearer ${token}` })
		},
		body: JSON.stringify({ query, variables }),
		signal: AbortSignal.timeout(15_000)
	});

	// SvelteKit only lets forms, commands and load functions write cookies, not queries.
	const newToken = response.headers.get('vendure-auth-token');
	if (newToken && newToken !== token) {
		if (query.trimStart().startsWith('mutation')) {
			cookies.set(TOKEN_COOKIE, newToken, {
				path: '/',
				httpOnly: true,
				sameSite: 'lax',
				maxAge: TOKEN_MAX_AGE
			});
			locals.staleSession = false;
		} else if (token) {
			// Vendure no longer knows our token. A cart is always started by a mutation, so nothing
			// is lost by dropping the new one: hooks.server.ts removes the cookie.
			locals.staleSession = true;
		}
	}

	const body = await response.json().catch(() => null);
	if (!response.ok || !body?.data || body.errors?.length) {
		const errors: { extensions?: { code?: string } }[] = body?.errors ?? [];
		throw new VendureError(
			`Vendure request failed (${response.status}): ${JSON.stringify(body?.errors ?? body)}`,
			errors.flatMap((error) => error.extensions?.code ?? [])
		);
	}
	return body.data;
}

const ERROR_MESSAGES: Record<string, string> = {
	ORDER_LIMIT_ERROR: 'Ennyi terméket már nem tudunk egy rendelésbe tenni.',
	NEGATIVE_QUANTITY_ERROR: 'A mennyiség nem lehet negatív.',
	INSUFFICIENT_STOCK_ERROR: 'Ebből a termékből nincs ennyi készleten.',
	NO_ACTIVE_ORDER_ERROR: 'A kosarad időközben kiürült.',
	EMAIL_ADDRESS_CONFLICT_ERROR: 'Ezzel az e-mail-címmel most nem lehet rendelni.',
	INELIGIBLE_SHIPPING_METHOD_ERROR: 'Ez a szállítási mód most nem választható.',
	ORDER_STATE_TRANSITION_ERROR:
		'A rendelést nem tudtuk véglegesíteni. Lehet, hogy valamelyik termék időközben elfogyott, kérjük, nézd át a kosarad.'
};

/** Hungarian text for a Vendure `ErrorResult`. */
export function errorMessage(error: { errorCode: string; message: string }) {
	const known = ERROR_MESSAGES[error.errorCode];
	if (!known) console.error('Vendure error without a Hungarian message:', error);
	return known ?? 'Valami hiba történt. Kérjük, próbáld újra.';
}
