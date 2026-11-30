import { redirect } from '@sveltejs/kit';
import type { EmailOtpType } from '@supabase/supabase-js';
import type { RequestHandler } from './$types';

// Destino del enlace mágico: canjea el código por una sesión (cookies) y vuelve.
export const GET: RequestHandler = async ({ locals, url }) => {
	const volver = url.searchParams.get('volver') ?? '/';
	const destino = volver.startsWith('/') && !volver.startsWith('//') ? volver : '/';
	const code = url.searchParams.get('code');
	const tokenHash = url.searchParams.get('token_hash');
	const tipo = url.searchParams.get('type') as EmailOtpType | null;

	if (locals.supabase) {
		const { error } = code
			? await locals.supabase.auth.exchangeCodeForSession(code)
			: tokenHash && tipo
				? await locals.supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo })
				: { error: new Error('Falta el código') };
		if (!error) redirect(303, destino);
	}
	redirect(303, '/entrar?error=enlace');
};
