// Acceso a datos. Con Supabase lee la base de datos (respetando RLS);
// sin Supabase devuelve los datos de ejemplo.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Artista, Espacio, Evento, EventoDetalle } from '#lib/tipos.ts';
import * as demo from './demo.ts';

const CAMPOS_EVENTO =
	'id, slug, titulo, resumen, programa_mano, disciplina, inicio, fin, precio_centimos, requiere_reserva, aforo, cartel_url, enlace_externo, estado, espacio:espacios(slug, nombre, ciudad, direccion)';

export async function proximosEventos(sb: SupabaseClient | null, limite = 30): Promise<Evento[]> {
	if (!sb) return demo.eventos;
	const { data, error } = await sb
		.from('eventos')
		.select(CAMPOS_EVENTO)
		.is('fusionado_en', null)
		.neq('estado', 'cancelado')
		.gte('inicio', new Date(Date.now() - 3 * 3600_000).toISOString())
		.order('inicio')
		.limit(limite);
	if (error) throw error;
	return data as unknown as Evento[];
}

export async function eventoPorSlug(sb: SupabaseClient | null, slug: string) {
	if (!sb) {
		const evento = demo.eventos.find((e) => e.slug === slug) ?? null;
		return { evento, plazasLibres: evento?.aforo ?? null };
	}
	const { data, error } = await sb
		.from('eventos')
		.select(
			`${CAMPOS_EVENTO}, fusionado_en,
			reparto:evento_artistas(rol, artista:artistas(slug, nombre_artistico)),
			obras:evento_obras(obra:obras(slug, titulo, autoria))`
		)
		.eq('slug', slug)
		.maybeSingle();
	if (error) throw error;
	if (!data) return { evento: null, plazasLibres: null };
	const { data: plazas } = await sb.rpc('plazas_libres', { p_evento: data.id });
	return { evento: data as unknown as EventoDetalle & { fusionado_en: string | null }, plazasLibres: plazas as number | null };
}

export async function artistaPorSlug(sb: SupabaseClient | null, slug: string) {
	if (!sb) {
		const artista = demo.artistas.find((a) => a.slug === slug) ?? null;
		const eventos = demo.eventos.filter((e) => e.reparto.some((r) => r.artista.slug === slug));
		return { artista, eventos, fans: 0 };
	}
	const { data: artista, error } = await sb
		.from('artistas')
		.select('id, slug, nombre_artistico, bio, disciplinas, roles, ciudad, foto_url, puntos, enlaces, es_menor, gestionado_por')
		.eq('slug', slug)
		.maybeSingle();
	if (error) throw error;
	if (!artista) return { artista: null, eventos: [], fans: 0 };

	const [{ data: filas }, { data: fans }] = await Promise.all([
		sb
			.from('evento_artistas')
			.select(`rol, evento:eventos!inner(${CAMPOS_EVENTO})`)
			.eq('artista_id', artista.id)
			.order('evento(inicio)', { ascending: false }),
		sb.rpc('num_fans_artista', { p_artista: artista.id })
	]);
	const eventos = ((filas ?? []) as unknown as { evento: Evento }[]).map((f) => f.evento);
	return { artista: artista as Artista, eventos, fans: Number(fans ?? 0) };
}

export async function listarEspacios(sb: SupabaseClient | null, soloTrueque = false): Promise<Espacio[]> {
	if (!sb) return demo.espacios.filter((e) => !soloTrueque || e.ofrece_trueque);
	let q = sb
		.from('espacios')
		.select('id, slug, nombre, descripcion, direccion, ciudad, latitud, longitud, ofrece_trueque, condiciones_trueque')
		.order('nombre');
	if (soloTrueque) q = q.eq('ofrece_trueque', true);
	const { data, error } = await q;
	if (error) throw error;
	return data as Espacio[];
}
