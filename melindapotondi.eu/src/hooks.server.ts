import type { Handle } from '@sveltejs/kit/hooks';
import { expiredTokenCookie } from '#lib/server/vendure.ts';

// Queries cannot write cookies, so a session that Vendure no longer knows is removed here.
// Without this every page view would start a new Vendure session, until the first cart change.
export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	if (event.locals.staleSession) {
		response.headers.append('set-cookie', expiredTokenCookie(event.cookies));
	}
	return response;
};
