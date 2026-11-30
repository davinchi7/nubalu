import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { listarEspacios } from '#lib/server/datos.ts';
import {
	type Duplicado,
	type ValoresEvento,
	buscarDuplicados,
	componerProgramaMano,
	leerFormulario,
	slugLibre,
	validar
} from '#lib/server/publicar.ts';
import { aSlug } from '#lib/texto.ts';

type Errores = ReturnType<typeof validar>['errores'];

// Misma forma en todos los fallos, para que la página pueda rellenar el formulario.
const fallo = (
	estado: number,
	valores: ValoresEvento,
	errores: Errores,
	extra: { mensaje?: string; duplicados?: Duplicado[] } = {}
) => fail(estado, { valores, errores, mensaje: extra.mensaje ?? null, duplicados: extra.duplicados ?? [] });

export const load: PageServerLoad = async ({ locals, url }) => {
	if (locals.supabase && !locals.usuario) redirect(303, `/entrar?volver=${encodeURIComponent(url.pathname)}`);
	return { espacios: await listarEspacios(locals.supabase) };
};

export const actions: Actions = {
	default: async ({ locals, request }) => {
		const formulario = await request.formData();
		const valores = leerFormulario(formulario);
		const forzar = formulario.get('no_es_duplicado') === 'si';

		const { errores, datos } = validar(valores);
		if (Object.keys(errores).length) return fallo(400, valores, errores);

		const sb = locals.supabase;
		if (!sb) return fallo(400, valores, errores, { mensaje: 'En modo demostración no se pueden publicar eventos.' });
		if (!locals.usuario) return fallo(401, valores, errores, { mensaje: 'Inicia sesión para publicar.' });

		const espacioExistente = valores.espacio_id && valores.espacio_id !== 'nuevo' ? valores.espacio_id : null;

		// ¿Ya lo ha publicado alguien? Mejor sumar a ese evento que duplicarlo.
		if (!forzar) {
			const duplicados = await buscarDuplicados(sb, valores.titulo, datos.inicio, espacioExistente);
			if (duplicados.length) return fallo(409, valores, errores, { duplicados });
		}

		let espacioId = espacioExistente;
		if (valores.espacio_id === 'nuevo') {
			const slug = await slugLibre(sb, 'espacios', aSlug(valores.espacio_nombre));
			const { data, error } = await sb
				.from('espacios')
				.insert({
					slug,
					nombre: valores.espacio_nombre,
					direccion: valores.espacio_direccion || null,
					ciudad: valores.espacio_ciudad || null,
					creado_por: locals.usuario.id
				})
				.select('id')
				.single();
			if (error) return fallo(400, valores, errores, { mensaje: `No se pudo crear el espacio: ${error.message}` });
			espacioId = data.id;
		}

		const slug = await slugLibre(sb, 'eventos', aSlug(valores.titulo));
		const { error } = await sb.from('eventos').insert({
			slug,
			titulo: valores.titulo,
			disciplina: valores.disciplina,
			inicio: datos.inicio,
			fin: datos.fin,
			espacio_id: espacioId,
			precio_centimos: datos.precio_centimos,
			requiere_reserva: valores.requiere_reserva,
			aforo: datos.aforo,
			resumen: valores.resumen || null,
			programa_mano: componerProgramaMano(valores),
			enlace_externo: valores.enlace_externo || null,
			publicado_por: locals.usuario.id
		});
		if (error) return fallo(400, valores, errores, { mensaje: `No se pudo publicar: ${error.message}` });

		redirect(303, `/evento/${slug}?publicado=1`);
	}
};
