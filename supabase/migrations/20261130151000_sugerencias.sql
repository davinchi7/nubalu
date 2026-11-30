-- Sugerencias: en cualquier pantalla, cualquiera (con o sin cuenta) puede
-- contar qué necesita o qué mejoraría. Se leen desde el panel (Studio) o con
-- el rol de servicio; desde la app solo se pueden enviar.

create table public.sugerencias (
	id uuid primary key default gen_random_uuid(),
	texto text not null check (char_length(texto) between 3 and 3000),
	-- Pantalla desde la que se envió (p. ej. /evento/dvorak-al-atardecer).
	pagina text check (char_length(pagina) <= 300),
	-- Momento en que se preguntó: 'boton', 'tras-reservar', 'tras-publicar'…
	momento text not null default 'boton' check (char_length(momento) <= 40),
	-- Opcional, por si quiere que le contestemos.
	responder_a text check (responder_a is null or responder_a ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
	perfil_id uuid references public.perfiles (id) on delete set null default auth.uid(),
	atendida boolean not null default false,
	creado_en timestamptz not null default now()
);

create index sugerencias_recientes_idx on public.sugerencias (creado_en desc) where not atendida;

alter table public.sugerencias enable row level security;

create policy "enviar sugerencia" on public.sugerencias for insert to anon, authenticated
	with check (perfil_id is not distinct from auth.uid() and not atendida);

grant insert on public.sugerencias to anon, authenticated;
