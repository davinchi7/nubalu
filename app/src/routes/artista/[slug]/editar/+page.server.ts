import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { fichaParaEditar, guardarContacto, leerFicha, validarFicha } from '#lib/server/artistas.ts';

export const load: PageServerLoad = async ({ locals, params, url }) => {
	if (!locals.supabase) error(400, 'En modo demostración no se pueden editar fichas.');
	if (!locals.usuario) redirect(303, `/entrar?volver=${encodeURIComponent(url.pathname)}`);
	const ficha = await fichaParaEditar(locals.supabase, params.slug, locals.usuario.id);
	if (!ficha) error(403, 'Solo puede editar esta ficha quien la gestiona.');
	return { ficha };
};

export const actions: Actions = {
	default: async ({ locals, params, request }) => {
		const sb = locals.supabase;
		if (!sb || !locals.usuario) error(401, 'Inicia sesión.');
		const ficha = await fichaParaEditar(sb, params.slug, locals.usuario.id);
		if (!ficha) error(403, 'Solo puede editar esta ficha quien la gestiona.');

		const valores = leerFicha(await request.formData());
		const { errores, fila, contacto } = validarFicha(valores);
		if (Object.keys(errores).length) return fail(400, { valores, errores, mensaje: null });

		const { error: e } = await sb.from('artistas').update(fila).eq('id', ficha.id);
		if (e) return fail(400, { valores, errores, mensaje: `No se pudo guardar: ${e.message}` });
		const { error: e2 } = await guardarContacto(sb, ficha.id, contacto);
		if (e2) return fail(400, { valores, errores, mensaje: `No se pudo guardar el contacto: ${e2.message}` });

		redirect(303, `/artista/${ficha.slug}?guardada=1`);
	}
};
