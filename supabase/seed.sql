-- Datos de ejemplo para desarrollo local (`npx supabase db reset`).
-- Ficticios. Las fechas son relativas a hoy para que siempre haya "próximos".

insert into public.espacios (slug, nombre, descripcion, direccion, ciudad, latitud, longitud, aforo_habitual, ofrece_trueque, condiciones_trueque, creado_por) values
	('centro-civico-la-lonja', 'Centro Cívico La Lonja', 'Sala polivalente con piano de cola y gradas retráctiles.', 'Calle del Mercado 4', 'Zaragoza', 41.6561, -0.8773, 120, true, 'Sala de ensayo gratis entre semana a cambio de un concierto al trimestre.', null),
	('patio-de-las-moreras', 'Patio de las Moreras', 'Patio al aire libre, ideal para danza y teatro de calle.', 'Plaza de San Felipe 2', 'Zaragoza', 41.6545, -0.8790, 200, false, null, null),
	('cafe-teatro-el-desvan', 'Café-teatro El Desván', 'Pequeña sala en el altillo de un café.', 'Calle Predicadores 21', 'Zaragoza', 41.6570, -0.8820, 40, true, 'Escenario libre los lunes para quien quiera probar repertorio.', null);

insert into public.artistas (slug, nombre_artistico, bio, disciplinas, roles, ciudad, gestionado_por) values
	('cuarteto-alba', 'Cuarteto Alba', 'Cuarteto de cuerda formado en el conservatorio. Repertorio clásico y músicas de cine.', '{musica}', '{cuarteto de cuerda}', 'Zaragoza', null),
	('lucia-ferrer', 'Lucía Ferrer', 'Actriz y dramaturga. Teatro de texto para salas pequeñas.', '{teatro}', '{actriz,dramaturga}', 'Zaragoza', null),
	('compania-raiz', 'Compañía Raíz', 'Danza contemporánea con música en directo.', '{danza,musica}', '{danza contemporánea}', 'Huesca', null);

insert into public.obras (slug, titulo, autoria, disciplina, creado_por) values
	('cuarteto-americano', 'Cuarteto «Americano»', 'Antonín Dvořák', 'musica', null),
	('la-casa-de-bernarda-alba', 'La casa de Bernarda Alba', 'Federico García Lorca', 'teatro', null);

insert into public.eventos (slug, titulo, resumen, programa_mano, disciplina, inicio, fin, espacio_id, precio_centimos, requiere_reserva, aforo, publicado_por)
select 'cuarteto-alba-dvorak', 'Dvořák al atardecer', 'El Cuarteto Alba toca el «Americano» en una sala con acústica de lujo.',
	E'## Por qué no deberías perdértelo\n\nDvořák escribió este cuarteto en tres semanas, de vacaciones en un pueblo de Iowa. Se oyen los pájaros y los trenes.\n\n## Claves de escucha\n\n- Primer movimiento: la viola presenta el tema. Síguela.\n- Segundo: un lamento que parece un espiritual.',
	'musica', date_trunc('day', now()) + interval '2 days 19 hours', date_trunc('day', now()) + interval '2 days 20 hours 15 minutes',
	id, 0, true, 80, null
from public.espacios where slug = 'centro-civico-la-lonja';

insert into public.eventos (slug, titulo, resumen, disciplina, inicio, espacio_id, precio_centimos, requiere_reserva, aforo, publicado_por)
select 'bernarda-en-el-desvan', 'Bernarda, en el desván', 'Lorca a un metro de distancia: cinco actrices y cuarenta sillas.',
	'teatro', date_trunc('day', now()) + interval '4 days 20 hours 30 minutes', id, 300, true, 40, null
from public.espacios where slug = 'cafe-teatro-el-desvan';

insert into public.eventos (slug, titulo, resumen, disciplina, inicio, espacio_id, precio_centimos, publicado_por)
select 'raiz-en-el-patio', 'Raíz en el patio', 'Danza contemporánea con percusión en directo. Al aire libre y sin reserva.',
	'danza', date_trunc('day', now()) + interval '6 days 12 hours', id, 0, null
from public.espacios where slug = 'patio-de-las-moreras';

insert into public.evento_artistas (evento_id, artista_id, rol)
select e.id, a.id, r.rol
from (values
	('cuarteto-alba-dvorak', 'cuarteto-alba', 'cuarteto'),
	('bernarda-en-el-desvan', 'lucia-ferrer', 'Bernarda'),
	('raiz-en-el-patio', 'compania-raiz', 'compañía')
) as r (evento, artista, rol)
join public.eventos e on e.slug = r.evento
join public.artistas a on a.slug = r.artista;

insert into public.evento_obras (evento_id, obra_id)
select e.id, o.id
from (values
	('cuarteto-alba-dvorak', 'cuarteto-americano'),
	('bernarda-en-el-desvan', 'la-casa-de-bernarda-alba')
) as r (evento, obra)
join public.eventos e on e.slug = r.evento
join public.obras o on o.slug = r.obra;
