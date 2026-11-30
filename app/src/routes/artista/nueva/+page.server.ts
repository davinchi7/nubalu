import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { guardarContacto, leerFicha, validarFicha } from '#lib/server/artistas.ts';
import { slugLibre } from '#lib/server/publicar.ts';
import { aSlug } from '#lib/texto.ts';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.supabase && !locals.usuario) redirect(303, `/entrar?volver=${encodeURIComponent(url.pathname)}`);
};

export const actions: Actions = {
	default: async ({ locals, request }) => {
		const valores = leerFicha(await request.formData());
		const { errores, fila, contacto } = validarFicha(valores);
		const sb = locals.supabase;
		if (Object.keys(errores).length) return fail(400, { valores, errores, mensaje: null });
		if (!sb || !locals.usuario) return fail(400, { valores, errores, mensaje: 'Inicia sesión para crear una ficha.' });

		const slug = await slugLibre(sb, 'artistas', aSlug(valores.nombre_artistico));
		const { data, error } = await sb
			.from('artistas')
			.insert({ ...fila, slug, gestionado_por: locals.usuario.id })
			.select('id')
			.single();
		if (error) return fail(400, { valores, errores, mensaje: `No se pudo crear la ficha: ${error.message}` });
		if (contacto.email || contacto.telefono) await guardarContacto(sb, data.id, contacto);

		redirect(303, `/artista/${slug}?creada=1`);
	}
};
