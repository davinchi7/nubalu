import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { artistaPorSlug } from '#lib/server/datos.ts';

export const load: PageServerLoad = async ({ locals, params }) => {
	const datos = await artistaPorSlug(locals.supabase, params.slug);
	if (!datos.artista) error(404, 'No encontramos esa ficha de artista');
	const { gestionado_por, ...artista } = datos.artista;

	const usuario = locals.usuario?.id ?? null;
	const esGestor = !!usuario && gestionado_por === usuario;
	let sigo = false;
	let solicitudPendiente = false;
	let solicitudesNuevas = 0;
	if (locals.supabase && usuario) {
		const [r1, r2] = await Promise.all([
			locals.supabase.rpc('sigo_artista', { p_artista: artista.id }),
			locals.supabase
				.from('solicitudes_contacto')
				.select('id, de_perfil', { count: 'exact' })
				.eq('artista_id', artista.id)
				.eq('estado', 'pendiente')
		]);
		sigo = !!r1.data;
		const filas = (r2.data ?? []) as { de_perfil: string }[];
		solicitudPendiente = filas.some((f) => f.de_perfil === usuario);
		if (esGestor) solicitudesNuevas = filas.length;
	}

	return {
		artista,
		eventos: datos.eventos,
		fans: datos.fans,
		esGestor,
		sigo,
		solicitudPendiente,
		solicitudesNuevas,
		emailUsuario: locals.usuario?.email ?? ''
	};
};

const MOTIVOS = ['actuacion', 'colaboracion', 'clases', 'prensa', 'otro'];

async function idDeFicha(sb: NonNullable<App.Locals['supabase']>, slug: string) {
	const { data } = await sb.from('artistas').select('id').eq('slug', slug).single();
	if (!data) error(404, 'Ficha no encontrada');
	return data.id as string;
}

export const actions: Actions = {
	seguir: async ({ locals, params, url }) => {
		if (!locals.supabase) return fail(400, { accion: 'fan', mensaje: 'No disponible en modo demostración.' });
		if (!locals.usuario) redirect(303, `/entrar?volver=${encodeURIComponent(url.pathname)}`);
		const id = await idDeFicha(locals.supabase, params.slug);
		await locals.supabase.from('seguimientos').insert({ perfil_id: locals.usuario.id, artista_id: id });
		return { accion: 'fan', mensaje: 'Ya eres fan: te avisaremos cuando anuncie actuaciones.' };
	},

	dejar: async ({ locals, params }) => {
		if (!locals.supabase || !locals.usuario) return fail(401, { accion: 'fan', mensaje: 'Inicia sesión.' });
		const id = await idDeFicha(locals.supabase, params.slug);
		await locals.supabase.from('seguimientos').delete().eq('perfil_id', locals.usuario.id).eq('artista_id', id);
		return { accion: 'fan', mensaje: 'Has dejado de seguir esta ficha.' };
	},

	contactar: async ({ locals, params, request, url }) => {
		if (!locals.supabase) return fail(400, { accion: 'contacto', mensaje: 'No disponible en modo demostración.' });
		if (!locals.usuario) redirect(303, `/entrar?volver=${encodeURIComponent(url.pathname + '#contacto')}`);
		const d = await request.formData();
		const nombre = String(d.get('nombre') ?? '').trim().slice(0, 80);
		const responderA = String(d.get('responder_a') ?? '').trim().slice(0, 200);
		const motivo = String(d.get('motivo') ?? 'otro');
		const mensaje = String(d.get('mensaje') ?? '').trim().slice(0, 2000);
		if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(responderA) || mensaje.length < 10 || !MOTIVOS.includes(motivo))
			return fail(400, { accion: 'contacto', mensaje: 'Revisa tu nombre, tu correo y escribe al menos un par de frases.' });

		const id = await idDeFicha(locals.supabase, params.slug);
		const { error: e } = await locals.supabase.from('solicitudes_contacto').insert({
			artista_id: id,
			de_perfil: locals.usuario.id,
			nombre,
			responder_a: responderA,
			motivo,
			mensaje
		});
		if (e)
			return fail(400, {
				accion: 'contacto',
				mensaje: e.code === '23505' ? 'Ya tienes un mensaje pendiente con esta ficha.' : `No se pudo enviar: ${e.message}`
			});
		return { accion: 'contacto', mensaje: 'Mensaje enviado. Si le interesa, te responderá a tu correo.' };
	}
};
