import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.supabase) error(400, 'En modo demostración no hay fichas propias.');
	if (!locals.usuario) redirect(303, `/entrar?volver=${encodeURIComponent(url.pathname)}`);

	const { data: fichas } = await locals.supabase
		.from('artistas')
		.select('id, slug, nombre_artistico, es_menor')
		.eq('gestionado_por', locals.usuario.id)
		.order('nombre_artistico');

	const ids = (fichas ?? []).map((f) => f.id);
	const { data: solicitudes } = ids.length
		? await locals.supabase
				.from('solicitudes_contacto')
				.select('id, artista_id, nombre, responder_a, motivo, mensaje, estado, creado_en')
				.in('artista_id', ids)
				.neq('estado', 'archivada')
				.order('creado_en', { ascending: false })
				.limit(100)
		: { data: [] };

	return { fichas: fichas ?? [], solicitudes: solicitudes ?? [] };
};

export const actions: Actions = {
	estado: async ({ locals, request }) => {
		if (!locals.supabase || !locals.usuario) return fail(401);
		const d = await request.formData();
		const estado = String(d.get('estado'));
		if (!['respondida', 'archivada', 'pendiente'].includes(estado)) return fail(400);
		const { error: e } = await locals.supabase.from('solicitudes_contacto').update({ estado }).eq('id', String(d.get('id')));
		if (e) return fail(400, { mensaje: e.message });
	}
};
