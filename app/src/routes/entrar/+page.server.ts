import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

const destinoSeguro = (v: string | null) => (v && v.startsWith('/') && !v.startsWith('//') ? v : '/');

export const load: PageServerLoad = ({ url }) => ({ volver: destinoSeguro(url.searchParams.get('volver')) });

export const actions: Actions = {
	// Entrada sin contraseña: enlace mágico al correo.
	enlace: async ({ locals, request, url }) => {
		if (!locals.supabase) return fail(400, { mensaje: 'En modo demostración no hay cuentas.' });
		const datos = await request.formData();
		const email = String(datos.get('email') ?? '').trim();
		const volver = destinoSeguro(String(datos.get('volver') ?? '/'));
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400, { mensaje: 'Revisa el correo.', email });

		const { error } = await locals.supabase.auth.signInWithOtp({
			email,
			options: { emailRedirectTo: `${url.origin}/auth/callback?volver=${encodeURIComponent(volver)}` }
		});
		if (error) return fail(400, { mensaje: error.message, email });
		return { enviado: true, email };
	},

	salir: async ({ locals }) => {
		await locals.supabase?.auth.signOut();
		redirect(303, '/');
	}
};
