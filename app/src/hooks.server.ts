import type { Handle } from '@sveltejs/kit/hooks';
import { crearClienteServidor } from '#lib/supabase.ts';

export const handle: Handle = async ({ event, resolve }) => {
	const supabase = crearClienteServidor(event.cookies);
	event.locals.supabase = supabase;
	event.locals.usuario = null;

	if (supabase) {
		// getUser() valida el token contra Auth; no fiarse solo de la cookie.
		const { data } = await supabase.auth.getUser();
		event.locals.usuario = data.user;
	}

	return resolve(event, {
		filterSerializedResponseHeaders: (nombre) => nombre === 'content-range' || nombre === 'x-supabase-api-version'
	});
};
