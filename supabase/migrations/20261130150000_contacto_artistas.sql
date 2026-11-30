-- «Contáctame en Nubalu»: cualquiera con cuenta escribe a una ficha de artista
-- sin ver su correo ni su teléfono. El mensaje lo lee quien gestiona la ficha
-- (el propio artista o, si es menor, su madre, padre o tutor) y decide si
-- responde al correo que le han dejado.

create type public.estado_solicitud as enum ('pendiente', 'respondida', 'archivada');

create table public.solicitudes_contacto (
	id uuid primary key default gen_random_uuid(),
	artista_id uuid not null references public.artistas (id) on delete cascade,
	de_perfil uuid not null references public.perfiles (id) on delete cascade default auth.uid(),
	nombre text not null check (char_length(nombre) between 1 and 80),
	-- Dónde quiere recibir la respuesta quien escribe (lo da a propósito).
	responder_a text not null check (responder_a ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
	motivo text not null default 'otro'
		check (motivo in ('actuacion', 'colaboracion', 'clases', 'prensa', 'otro')),
	mensaje text not null check (char_length(mensaje) between 10 and 2000),
	estado public.estado_solicitud not null default 'pendiente',
	creado_en timestamptz not null default now()
);

-- Una solicitud pendiente por persona y ficha: evita insistir.
create unique index solicitudes_una_pendiente on public.solicitudes_contacto (artista_id, de_perfil)
	where estado = 'pendiente';
create index solicitudes_artista_idx on public.solicitudes_contacto (artista_id, creado_en desc);

alter table public.solicitudes_contacto enable row level security;

create policy "escribir a una ficha" on public.solicitudes_contacto for insert to authenticated
	with check (
		de_perfil = auth.uid()
		and estado = 'pendiente'
		-- No tiene sentido escribirse a uno mismo.
		and not exists (select 1 from public.artistas a where a.id = artista_id and a.gestionado_por = auth.uid())
	);

create policy "ver mis solicitudes enviadas o recibidas" on public.solicitudes_contacto for select to authenticated
	using (
		de_perfil = auth.uid()
		or exists (select 1 from public.artistas a where a.id = artista_id and a.gestionado_por = auth.uid())
	);

create policy "gestionar solicitudes recibidas" on public.solicitudes_contacto for update to authenticated
	using (exists (select 1 from public.artistas a where a.id = artista_id and a.gestionado_por = auth.uid()))
	with check (exists (select 1 from public.artistas a where a.id = artista_id and a.gestionado_por = auth.uid()));

-- Solo puede cambiar el estado: el contenido del mensaje no se toca.
create function public.solo_cambia_estado_solicitud()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
	if (new.artista_id, new.de_perfil, new.nombre, new.responder_a, new.motivo, new.mensaje, new.creado_en)
		is distinct from (old.artista_id, old.de_perfil, old.nombre, old.responder_a, old.motivo, old.mensaje, old.creado_en) then
		raise exception 'Solo se puede cambiar el estado de una solicitud';
	end if;
	return new;
end;
$$;

create trigger solicitudes_solo_estado before update on public.solicitudes_contacto
	for each row execute function public.solo_cambia_estado_solicitud();

-- ¿Sigo a esta ficha? (para el botón de fan)
create function public.sigo_artista(p_artista uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
	select exists (select 1 from public.seguimientos where artista_id = p_artista and perfil_id = auth.uid());
$$;
grant execute on function public.sigo_artista(uuid) to authenticated;
