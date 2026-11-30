// Tipos de las tablas principales (ver supabase/migrations).
// Más adelante se pueden generar con `npx supabase gen types typescript --local`.

export type Disciplina = 'musica' | 'teatro' | 'danza' | 'otra';
export type EstadoEvento = 'comunitario' | 'confirmado' | 'oficial' | 'cancelado';
export type EstadoReserva = 'confirmada' | 'lista_espera' | 'cancelada';

export interface Espacio {
	id: string;
	slug: string;
	nombre: string;
	descripcion: string | null;
	direccion: string | null;
	ciudad: string | null;
	latitud: number | null;
	longitud: number | null;
	ofrece_trueque: boolean;
	condiciones_trueque: string | null;
}

export interface Artista {
	id: string;
	slug: string;
	nombre_artistico: string;
	bio: string | null;
	disciplinas: Disciplina[];
	roles: string[];
	ciudad: string | null;
	foto_url: string | null;
	puntos: number;
	enlaces?: Record<string, string>;
	es_menor?: boolean;
	gestionado_por?: string | null;
}

export interface Obra {
	id: string;
	slug: string;
	titulo: string;
	autoria: string | null;
	disciplina: Disciplina;
}

export interface Evento {
	id: string;
	slug: string;
	titulo: string;
	resumen: string | null;
	programa_mano: string | null;
	disciplina: Disciplina;
	inicio: string;
	fin: string | null;
	precio_centimos: number;
	requiere_reserva: boolean;
	aforo: number | null;
	cartel_url: string | null;
	enlace_externo: string | null;
	estado: EstadoEvento;
	espacio: Pick<Espacio, 'slug' | 'nombre' | 'ciudad' | 'direccion'> | null;
}

export interface EventoDetalle extends Evento {
	reparto: { rol: string; artista: Pick<Artista, 'slug' | 'nombre_artistico'> }[];
	obras: { obra: Pick<Obra, 'slug' | 'titulo' | 'autoria'> }[];
}

export const NOMBRE_DISCIPLINA: Record<Disciplina, string> = {
	musica: 'Música',
	teatro: 'Teatro',
	danza: 'Danza',
	otra: 'Otras artes'
};
