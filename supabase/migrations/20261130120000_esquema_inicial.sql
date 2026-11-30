-- Nubalu · esquema inicial
-- Eventos, espacios, artistas, obras, seguimientos (fans), reservas con aforo y medios.
-- Todas las tablas tienen RLS: lo que no permite una política, no se puede hacer
-- desde la app (con la clave pública). El rol service_role (servidor) se la salta.

-- ───────────────────────── Tipos ─────────────────────────

create type public.disciplina as enum ('musica', 'teatro', 'danza', 'otra');

-- comunitario: lo publicó cualquiera · confirmado: revisado por moderación
-- oficial: lo reclamó y gestiona la organización · cancelado
create type public.estado_evento as enum ('comunitario', 'confirmado', 'oficial', 'cancelado');

create type public.estado_reserva as enum ('confirmada', 'lista_espera', 'cancelada');

-- foto y video_corto viven en Cloudflare R2; enlace = vídeo largo incrustado
-- desde la cuenta del usuario (YouTube, Instagram, TikTok, Vimeo...).
create type public.tipo_medio as enum ('foto', 'video_corto', 'enlace');

create type public.estado_moderacion as enum ('pendiente', 'aprobado', 'rechazado');

-- ───────────────────────── Utilidades ─────────────────────────

create function public.tocar_actualizado_en()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
	new.actualizado_en := now();
	return new;
end;
$$;

-- ───────────────────────── Perfiles ─────────────────────────
-- Una fila por cuenta (auth.users). Las cuentas son siempre de personas adultas:
-- los menores de 18 aparecen como artistas gestionados por la cuenta de su
-- padre, madre o tutor, que responde de lo que se publica.

create table public.perfiles (
	id uuid primary key references auth.users (id) on delete cascade,
	nombre text not null default '' check (char_length(nombre) <= 80),
	alias text unique check (alias ~ '^[a-z0-9][a-z0-9-]{2,39}$'),
	avatar_url text,
	ciudad text,
	confirma_mayoria_edad boolean not null default false,
	creado_en timestamptz not null default now(),
	actualizado_en timestamptz not null default now()
);

create trigger perfiles_actualizado_en before update on public.perfiles
	for each row execute function public.tocar_actualizado_en();

-- Crea el perfil al registrarse.
create function public.crear_perfil_al_registrarse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
	insert into public.perfiles (id, nombre)
	values (new.id, coalesce(new.raw_user_meta_data ->> 'nombre', ''));
	return new;
end;
$$;

create trigger crear_perfil after insert on auth.users
	for each row execute function public.crear_perfil_al_registrarse();

-- ───────────────────────── Espacios ─────────────────────────

create table public.espacios (
	id uuid primary key default gen_random_uuid(),
	slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]*$'),
	nombre text not null check (char_length(nombre) between 2 and 120),
	descripcion text,
	direccion text,
	ciudad text,
	latitud double precision check (latitud between -90 and 90),
	longitud double precision check (longitud between -180 and 180),
	web text,
	aforo_habitual integer check (aforo_habitual > 0),
	-- Trueque: el espacio cede sala para ensayar o actuar a cambio de actuaciones.
	ofrece_trueque boolean not null default false,
	condiciones_trueque text,
	gestionado_por uuid references public.perfiles (id) on delete set null,
	creado_por uuid references public.perfiles (id) on delete set null default auth.uid(),
	creado_en timestamptz not null default now(),
	actualizado_en timestamptz not null default now()
);

create index espacios_ciudad_idx on public.espacios (ciudad);
create index espacios_trueque_idx on public.espacios (ofrece_trueque) where ofrece_trueque;

create trigger espacios_actualizado_en before update on public.espacios
	for each row execute function public.tocar_actualizado_en();

-- ───────────────────────── Artistas ─────────────────────────

create table public.artistas (
	id uuid primary key default gen_random_uuid(),
	slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]*$'),
	nombre_artistico text not null check (char_length(nombre_artistico) between 1 and 120),
	bio text,
	disciplinas public.disciplina[] not null default '{}',
	-- Roles habituales: músico, cantante, compositora, actriz, bailarín, dirección...
	roles text[] not null default '{}',
	ciudad text,
	foto_url text,
	-- Redes y webs: {"instagram": "...", "youtube": "..."}
	enlaces jsonb not null default '{}'::jsonb,
	-- Cuenta que gestiona la ficha: el propio artista o, si es menor, su tutor.
	gestionado_por uuid references public.perfiles (id) on delete set null default auth.uid(),
	es_menor boolean not null default false,
	-- Aparece en el buscador de músicos, actores y bailarines (nunca si es menor).
	visible_en_buscador boolean not null default true,
	-- Puntos por votos del público asistente (se calculan en el servidor).
	puntos integer not null default 0,
	creado_en timestamptz not null default now(),
	actualizado_en timestamptz not null default now(),
	constraint menores_fuera_del_buscador check (not (es_menor and visible_en_buscador))
);

create index artistas_disciplinas_idx on public.artistas using gin (disciplinas);
create index artistas_buscador_idx on public.artistas (ciudad) where visible_en_buscador;

create trigger artistas_actualizado_en before update on public.artistas
	for each row execute function public.tocar_actualizado_en();

-- Contacto privado ("Contáctame en Nubalu"): solo lo ve quien gestiona la ficha.
-- Se compartirá con otros mediante una función que registre la solicitud.
create table public.artista_contactos (
	artista_id uuid primary key references public.artistas (id) on delete cascade,
	email text,
	telefono text,
	notas text
);

-- ───────────────────────── Obras ─────────────────────────
-- Una obra (pieza, montaje, coreografía) puede representarse en muchos eventos
-- y por distintas compañías. Sus fans reciben aviso cuando se programa.

create table public.obras (
	id uuid primary key default gen_random_uuid(),
	slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]*$'),
	titulo text not null check (char_length(titulo) between 1 and 160),
	autoria text,
	disciplina public.disciplina not null default 'otra',
	descripcion text,
	creado_por uuid references public.perfiles (id) on delete set null default auth.uid(),
	creado_en timestamptz not null default now()
);

-- ───────────────────────── Eventos ─────────────────────────

create table public.eventos (
	id uuid primary key default gen_random_uuid(),
	slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]*$'),
	titulo text not null check (char_length(titulo) between 2 and 160),
	resumen text check (char_length(resumen) <= 280),
	-- Programa de mano digital: "por qué no deberías perdértelo", obras, intérpretes,
	-- claves de escucha. Markdown.
	programa_mano text,
	disciplina public.disciplina not null,
	inicio timestamptz not null,
	fin timestamptz,
	espacio_id uuid references public.espacios (id) on delete set null,
	precio_centimos integer not null default 0 check (precio_centimos >= 0),
	-- Si requiere reserva, el aforo limita las plazas confirmadas.
	requiere_reserva boolean not null default false,
	aforo integer check (aforo > 0),
	cartel_url text,
	enlace_externo text,
	-- Web del centro de la que se importó (si se importó).
	fuente_url text,
	estado public.estado_evento not null default 'comunitario',
	publicado_por uuid references public.perfiles (id) on delete set null default auth.uid(),
	-- Cuenta de la organización que lo reclamó (pasa a oficial).
	organizado_por uuid references public.perfiles (id) on delete set null,
	-- Si era un duplicado, apunta al evento con el que se fusionó.
	fusionado_en uuid references public.eventos (id) on delete set null,
	creado_en timestamptz not null default now(),
	actualizado_en timestamptz not null default now(),
	constraint fin_despues_de_inicio check (fin is null or fin > inicio),
	constraint reserva_necesita_aforo check (not requiere_reserva or aforo is not null)
);

create index eventos_proximos_idx on public.eventos (inicio) where fusionado_en is null;
create index eventos_espacio_idx on public.eventos (espacio_id);

create trigger eventos_actualizado_en before update on public.eventos
	for each row execute function public.tocar_actualizado_en();

-- Solo moderación (service_role) cambia estado o fusiona; quien publica no
-- puede autopromocionar su evento a "oficial".
create function public.proteger_estado_evento()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
	if coalesce(auth.role(), '') <> 'service_role' and current_user not in ('postgres', 'supabase_admin') then
		if tg_op = 'INSERT' then
			new.estado := 'comunitario';
			new.organizado_por := null;
			new.fusionado_en := null;
		elsif new.estado is distinct from old.estado
			or new.organizado_por is distinct from old.organizado_por
			or new.fusionado_en is distinct from old.fusionado_en then
			-- Excepción: la organización puede cancelar su propio evento.
			if not (new.estado = 'cancelado' and old.organizado_por = auth.uid()
				and new.organizado_por is not distinct from old.organizado_por
				and new.fusionado_en is not distinct from old.fusionado_en) then
				raise exception 'Solo moderación puede cambiar el estado, la organización o la fusión de un evento';
			end if;
		end if;
	end if;
	return new;
end;
$$;

create trigger eventos_proteger_estado before insert or update on public.eventos
	for each row execute function public.proteger_estado_evento();

-- ¿Puede la cuenta actual editar este evento?
create function public.puede_editar_evento(p_evento uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
	select exists (
		select 1 from public.eventos e
		where e.id = p_evento
			and auth.uid() is not null
			and (e.organizado_por = auth.uid()
				or (e.organizado_por is null and e.publicado_por = auth.uid()))
	);
$$;

create table public.evento_artistas (
	evento_id uuid not null references public.eventos (id) on delete cascade,
	artista_id uuid not null references public.artistas (id) on delete cascade,
	-- Rol en este evento: piano, dirección, Julieta, coreografía...
	rol text not null default '',
	orden smallint not null default 0,
	primary key (evento_id, artista_id, rol)
);

create index evento_artistas_artista_idx on public.evento_artistas (artista_id);

create table public.evento_obras (
	evento_id uuid not null references public.eventos (id) on delete cascade,
	obra_id uuid not null references public.obras (id) on delete cascade,
	orden smallint not null default 0,
	primary key (evento_id, obra_id)
);

create index evento_obras_obra_idx on public.evento_obras (obra_id);

-- ───────────────────────── Seguimientos (fans) ─────────────────────────

create table public.seguimientos (
	id uuid primary key default gen_random_uuid(),
	perfil_id uuid not null references public.perfiles (id) on delete cascade default auth.uid(),
	artista_id uuid references public.artistas (id) on delete cascade,
	obra_id uuid references public.obras (id) on delete cascade,
	espacio_id uuid references public.espacios (id) on delete cascade,
	creado_en timestamptz not null default now(),
	constraint sigue_a_una_cosa check (num_nonnulls(artista_id, obra_id, espacio_id) = 1)
);

create unique index seguimientos_artista_uq on public.seguimientos (perfil_id, artista_id) where artista_id is not null;
create unique index seguimientos_obra_uq on public.seguimientos (perfil_id, obra_id) where obra_id is not null;
create unique index seguimientos_espacio_uq on public.seguimientos (perfil_id, espacio_id) where espacio_id is not null;
create index seguimientos_artista_idx on public.seguimientos (artista_id) where artista_id is not null;
create index seguimientos_obra_idx on public.seguimientos (obra_id) where obra_id is not null;

-- Número de fans público sin exponer quién sigue a quién.
create function public.num_fans_artista(p_artista uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
	select count(*) from public.seguimientos where artista_id = p_artista;
$$;

-- ───────────────────────── Reservas con aforo ─────────────────────────

create table public.reservas (
	id uuid primary key default gen_random_uuid(),
	evento_id uuid not null references public.eventos (id) on delete cascade,
	perfil_id uuid not null references public.perfiles (id) on delete cascade,
	plazas smallint not null default 1 check (plazas between 1 and 10),
	estado public.estado_reserva not null default 'confirmada',
	-- Va en el QR de la entrada; se escanea en puerta.
	codigo uuid not null unique default gen_random_uuid(),
	asistida_en timestamptz,
	creado_en timestamptz not null default now()
);

create unique index reservas_una_activa_por_persona on public.reservas (evento_id, perfil_id)
	where estado <> 'cancelada';
create index reservas_evento_idx on public.reservas (evento_id, estado, creado_en);

create function public.plazas_libres(p_evento uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
	select case when e.aforo is null then null
		else greatest(e.aforo - coalesce((
			select sum(r.plazas) from public.reservas r
			where r.evento_id = e.id and r.estado = 'confirmada'), 0), 0)::integer
	end
	from public.eventos e where e.id = p_evento;
$$;

-- Reserva atómica: bloquea el evento para que dos personas no se lleven la
-- última plaza a la vez. Si no hay sitio, entra en lista de espera.
create function public.reservar(p_evento uuid, p_plazas smallint default 1)
returns public.reservas
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_evento public.eventos;
	v_ocupadas integer;
	v_reserva public.reservas;
begin
	if auth.uid() is null then
		raise exception 'Hay que iniciar sesión para reservar';
	end if;

	select * into v_evento from public.eventos where id = p_evento for update;
	if not found then
		raise exception 'El evento no existe';
	end if;
	if v_evento.estado = 'cancelado' or v_evento.fusionado_en is not null then
		raise exception 'Este evento no admite reservas';
	end if;
	if not v_evento.requiere_reserva then
		raise exception 'Este evento no necesita reserva: ¡ven directamente!';
	end if;
	if v_evento.inicio < now() then
		raise exception 'El evento ya ha empezado';
	end if;

	select coalesce(sum(plazas), 0) into v_ocupadas
	from public.reservas where evento_id = p_evento and estado = 'confirmada';

	insert into public.reservas (evento_id, perfil_id, plazas, estado)
	values (
		p_evento, auth.uid(), p_plazas,
		case when v_ocupadas + p_plazas <= v_evento.aforo then 'confirmada'::public.estado_reserva else 'lista_espera'::public.estado_reserva end
	)
	returning * into v_reserva;

	return v_reserva;
end;
$$;

-- Cancela una reserva propia y pasa a confirmadas las de la lista de espera
-- que quepan, por orden de llegada.
create function public.cancelar_reserva(p_reserva uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
	v_reserva public.reservas;
	v_libres integer;
	r record;
begin
	select * into v_reserva from public.reservas
	where id = p_reserva and perfil_id = auth.uid() and estado <> 'cancelada';
	if not found then
		raise exception 'Reserva no encontrada';
	end if;

	perform 1 from public.eventos where id = v_reserva.evento_id for update;

	update public.reservas set estado = 'cancelada' where id = p_reserva;

	v_libres := public.plazas_libres(v_reserva.evento_id);
	for r in
		select id, plazas from public.reservas
		where evento_id = v_reserva.evento_id and estado = 'lista_espera'
		order by creado_en
	loop
		exit when v_libres <= 0;
		if r.plazas <= v_libres then
			update public.reservas set estado = 'confirmada' where id = r.id;
			v_libres := v_libres - r.plazas;
		end if;
	end loop;
end;
$$;

-- ───────────────────────── Medios ─────────────────────────

create table public.medios (
	id uuid primary key default gen_random_uuid(),
	tipo public.tipo_medio not null,
	-- foto/video_corto: clave del objeto en R2 · enlace: URL de la plataforma
	url text not null,
	proveedor text not null default 'r2'
		check (proveedor in ('r2', 'youtube', 'instagram', 'tiktok', 'vimeo', 'otro')),
	duracion_segundos integer check (duracion_segundos > 0),
	ancho integer,
	alto integer,
	pie text check (char_length(pie) <= 500),
	evento_id uuid references public.eventos (id) on delete cascade,
	artista_id uuid references public.artistas (id) on delete cascade,
	obra_id uuid references public.obras (id) on delete cascade,
	subido_por uuid references public.perfiles (id) on delete set null default auth.uid(),
	-- El artista aprueba lo que entra en su ficha; moderación revisa el resto.
	estado public.estado_moderacion not null default 'pendiente',
	creado_en timestamptz not null default now(),
	constraint medio_con_destino check (num_nonnulls(evento_id, artista_id, obra_id) >= 1),
	constraint proveedor_coherente check ((tipo = 'enlace') = (proveedor <> 'r2')),
	constraint video_con_duracion check (tipo <> 'video_corto' or duracion_segundos is not null)
);

create index medios_evento_idx on public.medios (evento_id) where estado = 'aprobado';
create index medios_artista_idx on public.medios (artista_id) where estado = 'aprobado';

-- ───────────────────────── Seguridad (RLS) ─────────────────────────

alter table public.perfiles enable row level security;
alter table public.espacios enable row level security;
alter table public.artistas enable row level security;
alter table public.artista_contactos enable row level security;
alter table public.obras enable row level security;
alter table public.eventos enable row level security;
alter table public.evento_artistas enable row level security;
alter table public.evento_obras enable row level security;
alter table public.seguimientos enable row level security;
alter table public.reservas enable row level security;
alter table public.medios enable row level security;

-- Perfiles: públicos; cada cual edita el suyo.
create policy "perfiles visibles" on public.perfiles for select using (true);
create policy "editar mi perfil" on public.perfiles for update
	using (id = auth.uid()) with check (id = auth.uid());

-- Espacios
create policy "espacios visibles" on public.espacios for select using (true);
create policy "añadir espacio" on public.espacios for insert to authenticated
	with check (creado_por = auth.uid());
create policy "editar espacio" on public.espacios for update to authenticated
	using (coalesce(gestionado_por, creado_por) = auth.uid());

-- Artistas
create policy "artistas visibles" on public.artistas for select using (true);
create policy "crear ficha de artista" on public.artistas for insert to authenticated
	with check (gestionado_por = auth.uid());
create policy "editar ficha de artista" on public.artistas for update to authenticated
	using (gestionado_por = auth.uid()) with check (gestionado_por = auth.uid());
create policy "borrar ficha de artista" on public.artistas for delete to authenticated
	using (gestionado_por = auth.uid());

create policy "mi contacto privado" on public.artista_contactos for all to authenticated
	using (exists (select 1 from public.artistas a where a.id = artista_id and a.gestionado_por = auth.uid()))
	with check (exists (select 1 from public.artistas a where a.id = artista_id and a.gestionado_por = auth.uid()));

-- Obras
create policy "obras visibles" on public.obras for select using (true);
create policy "añadir obra" on public.obras for insert to authenticated
	with check (creado_por = auth.uid());
create policy "editar obra" on public.obras for update to authenticated
	using (creado_por = auth.uid());

-- Eventos: cualquiera con cuenta publica (entra como comunitario).
create policy "eventos visibles" on public.eventos for select using (true);
create policy "publicar evento" on public.eventos for insert to authenticated
	with check (publicado_por = auth.uid());
create policy "editar evento" on public.eventos for update to authenticated
	using (public.puede_editar_evento(id));

create policy "reparto visible" on public.evento_artistas for select using (true);
create policy "editar reparto" on public.evento_artistas for all to authenticated
	using (public.puede_editar_evento(evento_id))
	with check (public.puede_editar_evento(evento_id));

create policy "obras del evento visibles" on public.evento_obras for select using (true);
create policy "editar obras del evento" on public.evento_obras for all to authenticated
	using (public.puede_editar_evento(evento_id))
	with check (public.puede_editar_evento(evento_id));

-- Seguimientos: privados (el número de fans sale de num_fans_artista).
create policy "mis seguimientos" on public.seguimientos for select to authenticated
	using (perfil_id = auth.uid());
create policy "seguir" on public.seguimientos for insert to authenticated
	with check (perfil_id = auth.uid());
create policy "dejar de seguir" on public.seguimientos for delete to authenticated
	using (perfil_id = auth.uid());

-- Reservas: se crean y cancelan con reservar() y cancelar_reserva().
create policy "ver mis reservas o las de mi evento" on public.reservas for select to authenticated
	using (perfil_id = auth.uid() or public.puede_editar_evento(evento_id));

-- Medios: lo aprobado es público; lo propio, siempre visible para quien lo subió.
create policy "medios visibles" on public.medios for select
	using (estado = 'aprobado' or subido_por = auth.uid());
create policy "subir medio" on public.medios for insert to authenticated
	with check (subido_por = auth.uid() and estado = 'pendiente');
create policy "borrar mi medio" on public.medios for delete to authenticated
	using (subido_por = auth.uid());
-- El artista modera lo que se sube a su ficha.
create policy "moderar medios de mi ficha" on public.medios for update to authenticated
	using (exists (select 1 from public.artistas a where a.id = artista_id and a.gestionado_por = auth.uid()));

-- Funciones expuestas a la API
revoke execute on function public.reservar(uuid, smallint) from public, anon;
revoke execute on function public.cancelar_reserva(uuid) from public, anon;
grant execute on function public.reservar(uuid, smallint) to authenticated;
grant execute on function public.cancelar_reserva(uuid) to authenticated;
grant execute on function public.plazas_libres(uuid) to anon, authenticated;
grant execute on function public.num_fans_artista(uuid) to anon, authenticated;
