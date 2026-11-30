// Fichas de artista: formulario, validación y lecturas para quien las gestiona.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Disciplina } from '#lib/tipos.ts';

const DISCIPLINAS: Disciplina[] = ['musica', 'teatro', 'danza', 'otra'];
export const REDES = ['web', 'instagram', 'youtube', 'tiktok', 'spotify'] as const;
export type Red = (typeof REDES)[number];

export interface ValoresFicha {
	nombre_artistico: string;
	bio: string;
	disciplinas: string[];
	roles: string;
	ciudad: string;
	enlaces: Partial<Record<Red, string>>;
	es_menor: boolean;
	confirma_tutela: boolean;
	visible_en_buscador: boolean;
	email: string;
	telefono: string;
}

const t = (d: FormData, k: string, max = 2000) => String(d.get(k) ?? '').trim().slice(0, max);

export function leerFicha(d: FormData): ValoresFicha {
	const enlaces: ValoresFicha['enlaces'] = {};
	for (const red of REDES) {
		const v = t(d, `enlace_${red}`, 300);
		if (v) enlaces[red] = v;
	}
	return {
		nombre_artistico: t(d, 'nombre_artistico', 120),
		bio: t(d, 'bio', 3000),
		disciplinas: d.getAll('disciplinas').map(String),
		roles: t(d, 'roles', 300),
		ciudad: t(d, 'ciudad', 80),
		enlaces,
		es_menor: d.get('es_menor') === 'on',
		confirma_tutela: d.get('confirma_tutela') === 'on',
		visible_en_buscador: d.get('visible_en_buscador') === 'on',
		email: t(d, 'email', 200),
		telefono: t(d, 'telefono', 40)
	};
}

export function validarFicha(v: ValoresFicha) {
	const errores: Partial<Record<keyof ValoresFicha | 'enlaces', string>> = {};
	if (!v.nombre_artistico) errores.nombre_artistico = '¿Cómo te conoce el público?';
	if (!v.disciplinas.length || v.disciplinas.some((x) => !DISCIPLINAS.includes(x as Disciplina)))
		errores.disciplinas = 'Elige al menos una disciplina.';
	if (v.es_menor && !v.confirma_tutela)
		errores.confirma_tutela = 'Para una ficha de menor, confirma que eres su madre, padre o tutor legal.';
	if (Object.values(v.enlaces).some((u) => !/^https:\/\/\S+$/.test(u!))) errores.enlaces = 'Los enlaces deben empezar por https://';
	if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errores.email = 'Correo no válido.';

	return {
		errores,
		fila: {
			nombre_artistico: v.nombre_artistico,
			bio: v.bio || null,
			disciplinas: v.disciplinas as Disciplina[],
			roles: v.roles
				.split(',')
				.map((r) => r.trim())
				.filter(Boolean)
				.slice(0, 10),
			ciudad: v.ciudad || null,
			enlaces: v.enlaces,
			es_menor: v.es_menor,
			// Los menores nunca salen en el buscador.
			visible_en_buscador: v.es_menor ? false : v.visible_en_buscador
		},
		contacto: { email: v.email || null, telefono: v.telefono || null }
	};
}

/** Ficha + contacto privado, solo si la gestiona `usuario`. */
export async function fichaParaEditar(sb: SupabaseClient, slug: string, usuario: string) {
	const { data } = await sb
		.from('artistas')
		.select('id, slug, nombre_artistico, bio, disciplinas, roles, ciudad, enlaces, es_menor, visible_en_buscador, gestionado_por, contacto:artista_contactos(email, telefono)')
		.eq('slug', slug)
		.maybeSingle();
	if (!data || data.gestionado_por !== usuario) return null;
	const contacto = (Array.isArray(data.contacto) ? data.contacto[0] : data.contacto) as { email: string | null; telefono: string | null } | null;
	const valores: ValoresFicha = {
		nombre_artistico: data.nombre_artistico,
		bio: data.bio ?? '',
		disciplinas: data.disciplinas,
		roles: (data.roles as string[]).join(', '),
		ciudad: data.ciudad ?? '',
		enlaces: data.enlaces ?? {},
		es_menor: data.es_menor,
		confirma_tutela: data.es_menor,
		visible_en_buscador: data.visible_en_buscador,
		email: contacto?.email ?? '',
		telefono: contacto?.telefono ?? ''
	};
	return { id: data.id as string, slug: data.slug as string, valores };
}

export async function guardarContacto(sb: SupabaseClient, artistaId: string, contacto: { email: string | null; telefono: string | null }) {
	return sb.from('artista_contactos').upsert({ artista_id: artistaId, ...contacto });
}
