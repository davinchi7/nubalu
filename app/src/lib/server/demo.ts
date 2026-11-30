// Datos de ejemplo para el modo demostración (sin Supabase). Reflejan supabase/seed.sql.
import type { Artista, Espacio, EventoDetalle } from '#lib/tipos.ts';

const dentroDe = (dias: number, horas: number, minutos = 0) => {
	const d = new Date();
	d.setUTCHours(0, 0, 0, 0);
	d.setUTCDate(d.getUTCDate() + dias);
	d.setUTCHours(horas, minutos);
	return d.toISOString();
};

export const espacios: Espacio[] = [
	{
		id: 'e1', slug: 'centro-civico-la-lonja', nombre: 'Centro Cívico La Lonja',
		descripcion: 'Sala polivalente con piano de cola y gradas retráctiles.',
		direccion: 'Calle del Mercado 4', ciudad: 'Zaragoza', latitud: 41.6561, longitud: -0.8773,
		ofrece_trueque: true, condiciones_trueque: 'Sala de ensayo gratis entre semana a cambio de un concierto al trimestre.'
	},
	{
		id: 'e2', slug: 'patio-de-las-moreras', nombre: 'Patio de las Moreras',
		descripcion: 'Patio al aire libre, ideal para danza y teatro de calle.',
		direccion: 'Plaza de San Felipe 2', ciudad: 'Zaragoza', latitud: 41.6545, longitud: -0.879,
		ofrece_trueque: false, condiciones_trueque: null
	},
	{
		id: 'e3', slug: 'cafe-teatro-el-desvan', nombre: 'Café-teatro El Desván',
		descripcion: 'Pequeña sala en el altillo de un café.',
		direccion: 'Calle Predicadores 21', ciudad: 'Zaragoza', latitud: 41.657, longitud: -0.882,
		ofrece_trueque: true, condiciones_trueque: 'Escenario libre los lunes para quien quiera probar repertorio.'
	}
];

export const artistas: Artista[] = [
	{ id: 'a1', slug: 'cuarteto-alba', nombre_artistico: 'Cuarteto Alba', bio: 'Cuarteto de cuerda formado en el conservatorio. Repertorio clásico y músicas de cine.', disciplinas: ['musica'], roles: ['cuarteto de cuerda'], ciudad: 'Zaragoza', foto_url: null, puntos: 0 },
	{ id: 'a2', slug: 'lucia-ferrer', nombre_artistico: 'Lucía Ferrer', bio: 'Actriz y dramaturga. Teatro de texto para salas pequeñas.', disciplinas: ['teatro'], roles: ['actriz', 'dramaturga'], ciudad: 'Zaragoza', foto_url: null, puntos: 0 },
	{ id: 'a3', slug: 'compania-raiz', nombre_artistico: 'Compañía Raíz', bio: 'Danza contemporánea con música en directo.', disciplinas: ['danza', 'musica'], roles: ['danza contemporánea'], ciudad: 'Huesca', foto_url: null, puntos: 0 }
];

const espacio = (slug: string) => {
	const e = espacios.find((x) => x.slug === slug)!;
	return { slug: e.slug, nombre: e.nombre, ciudad: e.ciudad, direccion: e.direccion };
};
const artista = (slug: string) => {
	const a = artistas.find((x) => x.slug === slug)!;
	return { slug: a.slug, nombre_artistico: a.nombre_artistico };
};

export const eventos: EventoDetalle[] = [
	{
		id: 'v1', slug: 'cuarteto-alba-dvorak', titulo: 'Dvořák al atardecer',
		resumen: 'El Cuarteto Alba toca el «Americano» en una sala con acústica de lujo.',
		programa_mano: '## Por qué no deberías perdértelo\n\nDvořák escribió este cuarteto en tres semanas, de vacaciones en un pueblo de Iowa. Se oyen los pájaros y los trenes.\n\n## Claves de escucha\n\n- Primer movimiento: la viola presenta el tema. Síguela.\n- Segundo: un lamento que parece un espiritual.',
		disciplina: 'musica', inicio: dentroDe(2, 18), fin: dentroDe(2, 19, 15), precio_centimos: 0,
		requiere_reserva: true, aforo: 80, cartel_url: null, enlace_externo: null, estado: 'comunitario',
		espacio: espacio('centro-civico-la-lonja'),
		reparto: [{ rol: 'cuarteto', artista: artista('cuarteto-alba') }],
		obras: [{ obra: { slug: 'cuarteto-americano', titulo: 'Cuarteto «Americano»', autoria: 'Antonín Dvořák' } }]
	},
	{
		id: 'v2', slug: 'bernarda-en-el-desvan', titulo: 'Bernarda, en el desván',
		resumen: 'Lorca a un metro de distancia: cinco actrices y cuarenta sillas.', programa_mano: null,
		disciplina: 'teatro', inicio: dentroDe(4, 19, 30), fin: null, precio_centimos: 300,
		requiere_reserva: true, aforo: 40, cartel_url: null, enlace_externo: null, estado: 'comunitario',
		espacio: espacio('cafe-teatro-el-desvan'),
		reparto: [{ rol: 'Bernarda', artista: artista('lucia-ferrer') }],
		obras: [{ obra: { slug: 'la-casa-de-bernarda-alba', titulo: 'La casa de Bernarda Alba', autoria: 'Federico García Lorca' } }]
	},
	{
		id: 'v3', slug: 'raiz-en-el-patio', titulo: 'Raíz en el patio',
		resumen: 'Danza contemporánea con percusión en directo. Al aire libre y sin reserva.', programa_mano: null,
		disciplina: 'danza', inicio: dentroDe(6, 11), fin: null, precio_centimos: 0,
		requiere_reserva: false, aforo: null, cartel_url: null, enlace_externo: null, estado: 'comunitario',
		espacio: espacio('patio-de-las-moreras'),
		reparto: [{ rol: 'compañía', artista: artista('compania-raiz') }],
		obras: []
	}
];
