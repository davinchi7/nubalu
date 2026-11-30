// Publicar un evento: validación, detección de duplicados y alta.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Disciplina } from '#lib/tipos.ts';
import { aSlug } from '#lib/texto.ts';
import { diaLocal, localAIso } from '#lib/fechas.ts';

const DISCIPLINAS: Disciplina[] = ['musica', 'teatro', 'danza', 'otra'];

export interface ValoresEvento {
	titulo: string;
	disciplina: string;
	inicio: string;
	fin: string;
	espacio_id: string;
	espacio_nombre: string;
	espacio_direccion: string;
	espacio_ciudad: string;
	precio: string;
	requiere_reserva: boolean;
	aforo: string;
	resumen: string;
	por_que: string;
	claves: string;
	quien: string;
	enlace_externo: string;
}

export interface Duplicado {
	slug: string;
	titulo: string;
	inicio: string;
	espacio: string | null;
}

const texto = (d: FormData, k: string, max = 2000) => String(d.get(k) ?? '').trim().slice(0, max);

export function leerFormulario(d: FormData): ValoresEvento {
	return {
		titulo: texto(d, 'titulo', 160),
		disciplina: texto(d, 'disciplina'),
		inicio: texto(d, 'inicio'),
		fin: texto(d, 'fin'),
		espacio_id: texto(d, 'espacio_id'),
		espacio_nombre: texto(d, 'espacio_nombre', 120),
		espacio_direccion: texto(d, 'espacio_direccion', 200),
		espacio_ciudad: texto(d, 'espacio_ciudad', 80),
		precio: texto(d, 'precio', 10),
		requiere_reserva: d.get('requiere_reserva') === 'on',
		aforo: texto(d, 'aforo', 6),
		resumen: texto(d, 'resumen', 280),
		por_que: texto(d, 'por_que', 4000),
		claves: texto(d, 'claves', 4000),
		quien: texto(d, 'quien', 4000),
		enlace_externo: texto(d, 'enlace_externo', 500)
	};
}

/** Devuelve los errores por campo (vacío si todo está bien) y los datos listos para guardar. */
export function validar(v: ValoresEvento) {
	const errores: Partial<Record<keyof ValoresEvento, string>> = {};
	if (v.titulo.length < 2) errores.titulo = 'Ponle un título.';
	if (!DISCIPLINAS.includes(v.disciplina as Disciplina)) errores.disciplina = 'Elige una disciplina.';

	const inicio = localAIso(v.inicio);
	if (!inicio) errores.inicio = 'Indica día y hora.';
	else if (new Date(inicio).getTime() < Date.now() - 3600_000) errores.inicio = 'Esa fecha ya ha pasado.';

	const fin = v.fin ? localAIso(v.fin) : null;
	if (v.fin && !fin) errores.fin = 'Hora de fin no válida.';
	else if (fin && inicio && fin <= inicio) errores.fin = 'Debe terminar después de empezar.';

	if (v.espacio_id === 'nuevo' && v.espacio_nombre.length < 2) errores.espacio_nombre = '¿Cómo se llama el sitio?';

	const precio = v.precio === '' ? 0 : Number(v.precio.replace(',', '.'));
	if (!Number.isFinite(precio) || precio < 0 || precio > 1000) errores.precio = 'Precio no válido.';

	const aforo = v.aforo ? Number(v.aforo) : null;
	if (v.requiere_reserva && !(aforo && Number.isInteger(aforo) && aforo > 0 && aforo <= 100000))
		errores.aforo = 'Con reserva, indica cuántas plazas hay.';

	if (v.enlace_externo && !/^https?:\/\/\S+$/.test(v.enlace_externo)) errores.enlace_externo = 'Debe empezar por https://';

	return {
		errores,
		datos: {
			inicio: inicio!,
			fin,
			precio_centimos: Math.round(precio * 100),
			aforo: v.requiere_reserva ? aforo : null
		}
	};
}

/** Programa de mano guiado → Markdown. */
export function componerProgramaMano(v: ValoresEvento): string | null {
	const secciones = [
		['Por qué no deberías perdértelo', v.por_que],
		['Claves para disfrutarlo', v.claves],
		['Quién actúa', v.quien]
	].filter(([, cuerpo]) => cuerpo);
	if (!secciones.length) return null;
	return secciones.map(([titulo, cuerpo]) => `## ${titulo}\n\n${cuerpo}`).join('\n\n');
}

const palabras = (t: string) => new Set(aSlug(t, 200).split('-').filter((p) => p.length > 3));

/** Eventos del mismo día en el mismo sitio, o con un título muy parecido. */
export async function buscarDuplicados(
	sb: SupabaseClient,
	titulo: string,
	inicioIso: string,
	espacioId: string | null
): Promise<Duplicado[]> {
	const t = new Date(inicioIso).getTime();
	const { data } = await sb
		.from('eventos')
		.select('slug, titulo, inicio, espacio_id, espacio:espacios(nombre)')
		.is('fusionado_en', null)
		.gte('inicio', new Date(t - 36 * 3600_000).toISOString())
		.lte('inicio', new Date(t + 36 * 3600_000).toISOString())
		.limit(200);

	const dia = diaLocal(inicioIso);
	const mias = palabras(titulo);
	return ((data ?? []) as unknown as (Duplicado & { espacio_id: string | null; espacio: { nombre: string } | null })[])
		.filter((e) => diaLocal(e.inicio) === dia)
		.filter((e) => {
			if (espacioId && e.espacio_id === espacioId) return true;
			const suyas = palabras(e.titulo);
			const comunes = [...mias].filter((p) => suyas.has(p)).length;
			return comunes > 0 && comunes / Math.min(mias.size, suyas.size) >= 0.5;
		})
		.map((e) => ({ slug: e.slug, titulo: e.titulo, inicio: e.inicio, espacio: e.espacio?.nombre ?? null }));
}

/** Busca un slug libre en una tabla: base, base-2, base-3… */
export async function slugLibre(sb: SupabaseClient, tabla: 'eventos' | 'espacios' | 'artistas', base: string) {
	const { data } = await sb.from(tabla).select('slug').like('slug', `${base}%`);
	const usados = new Set((data ?? []).map((f: { slug: string }) => f.slug));
	if (!usados.has(base)) return base;
	for (let i = 2; ; i++) if (!usados.has(`${base}-${i}`)) return `${base}-${i}`;
}
