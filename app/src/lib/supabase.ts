import { createBrowserClient, createServerClient, isBrowser } from '@supabase/ssr';
import { PUBLIC_SUPABASE_KEY, PUBLIC_SUPABASE_URL } from '$app/env/public';
import type { Cookies } from '@sveltejs/kit';

/** Sin URL ni clave, la app funciona en modo demostración. */
export const supabaseConfigurado = Boolean(PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_KEY);

export function crearClienteServidor(cookies: Cookies) {
	if (!supabaseConfigurado) return null;
	return createServerClient(PUBLIC_SUPABASE_URL!, PUBLIC_SUPABASE_KEY!, {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: (lista) => {
				for (const { name, value, options } of lista) cookies.set(name, value, { ...options, path: '/' });
			}
		}
	});
}

export function crearClienteNavegador() {
	if (!supabaseConfigurado || !isBrowser()) return null;
	return createBrowserClient(PUBLIC_SUPABASE_URL!, PUBLIC_SUPABASE_KEY!);
}
