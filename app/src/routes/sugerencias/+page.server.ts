import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

const rutaSegura = (v: string | null) => (v && v.startsWith('/') && !v.startsWith('//') ? v.slice(0, 300) : null);

export const load: PageServerLoad = ({ url, locals }) => ({
	desde: rutaSegura(url.searchParams.get('desde')),
	momento: (url.searchParams.get('momento') ?? 'boton').slice(0, 40),
	email: locals.usuario?.email ?? ''
});

export const actions: Actions = {
	default: async ({ locals, request }) => {
		const d = await request.formData();
		const texto = String(d.get('texto') ?? '').trim().slice(0, 3000);
		const responderA = String(d.get('responder_a') ?? '').trim().slice(0, 200);
		if (texto.length < 3) return fail(400, { texto, mensaje: 'Cuéntanos un poco más.' });
		if (responderA && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(responderA))
			return fail(400, { texto, mensaje: 'Ese correo no parece válido (puedes dejarlo vacío).' });
		if (!locals.supabase) return { enviada: true }; // modo demostración: se da por recibida

		const { error } = await locals.supabase.from('sugerencias').insert({
			texto,
			pagina: rutaSegura(String(d.get('pagina') ?? '')),
			momento: String(d.get('momento') ?? 'boton').slice(0, 40),
			responder_a: responderA || null,
			perfil_id: locals.usuario?.id ?? null
		});
		if (error) return fail(400, { texto, mensaje: 'No se pudo enviar. Inténtalo de nuevo en un momento.' });
		return { enviada: true };
	}
};
