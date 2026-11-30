<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import TarjetaEvento from '#lib/componentes/TarjetaEvento.svelte';
	import { NOMBRE_DISCIPLINA } from '#lib/tipos.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const a = $derived(data.artista);
	const redes: Record<string, string> = { web: 'Web', instagram: 'Instagram', youtube: 'YouTube', tiktok: 'TikTok', spotify: 'Spotify' };
	const aviso = $derived(
		page.url.searchParams.has('creada') ? '¡Ficha creada! Comparte tu tarjeta con QR para sumar fans.'
		: page.url.searchParams.has('guardada') ? 'Cambios guardados.'
		: null
	);
</script>

<svelte:head>
	<title>{a.nombre_artistico} · Nubalu</title>
	{#if a.bio}<meta name="description" content={a.bio.slice(0, 160)} />{/if}
</svelte:head>

{#if aviso && !form}<p class="aviso" role="status">{aviso}</p>{/if}

<header class="ficha">
	<p>
		{#each a.disciplinas as d (d)}<span class="etiqueta {d}">{NOMBRE_DISCIPLINA[d]}</span>{' '}{/each}
	</p>
	<h1>{a.nombre_artistico}</h1>
	{#if a.roles.length || a.ciudad}<p class="apagado">{[a.roles.join(' · '), a.ciudad].filter(Boolean).join(' · ')}</p>{/if}
	<p class="cifras"><strong>{data.fans}</strong> {data.fans === 1 ? "fan" : "fans"} · <strong>{a.puntos}</strong> puntos del público</p>

	<div class="acciones">
		{#if data.esGestor}
			<a class="boton" href="/artista/{a.slug}/editar">Editar ficha</a>
			<a class="boton secundario" href="/artista/{a.slug}/tarjeta">Tarjeta con QR</a>
			<a class="boton secundario" href="/mis-fichas">Mensajes{data.solicitudesNuevas ? ` (${data.solicitudesNuevas})` : ''}</a>
		{:else}
			<form method="POST" action={data.sigo ? '?/dejar' : '?/seguir'} use:enhance>
				<button class="boton {data.sigo ? 'secundario' : ''}">{data.sigo ? 'Eres fan ✓' : 'Hacerme fan'}</button>
			</form>
			<a class="boton secundario" href="#contacto">Contáctame en Nubalu</a>
		{/if}
	</div>
	{#if form?.accion === 'fan'}<p role="status">{form.mensaje}</p>{/if}

	{#if a.bio}<p class="bio">{a.bio}</p>{/if}
	{#if a.enlaces && Object.keys(a.enlaces).length}
		<p class="redes">
			{#each Object.entries(a.enlaces) as [red, url] (red)}
				<a href={url} rel="noopener nofollow" target="_blank">{redes[red] ?? red}</a>
			{/each}
		</p>
	{/if}
</header>

<section>
	<h2>Actuaciones</h2>
	{#if data.eventos.length === 0}
		<p class="apagado">Aún no hay actuaciones registradas.</p>
	{:else}
		<ul class="lista">
			{#each data.eventos as evento (evento.id)}<li><TarjetaEvento {evento} /></li>{/each}
		</ul>
	{/if}
</section>

{#if !data.esGestor}
	<section id="contacto" class="tarjeta contacto">
		<h2>Contáctame en Nubalu</h2>
		<p class="apagado">
			Escribe para proponer una actuación, una colaboración o lo que quieras. No verás su correo ni su teléfono:
			{a.es_menor ? 'lo leerá su madre, padre o tutor' : 'decide quien gestiona la ficha'} y, si le interesa, te contestará al correo que dejes.
		</p>
		{#if form?.accion === 'contacto'}<p class="aviso" role="status">{form.mensaje}</p>{/if}
		{#if data.solicitudPendiente}
			<p>Ya le has escrito. Espera su respuesta en tu correo.</p>
		{:else}
			<form method="POST" action="?/contactar" use:enhance>
				<label for="nombre">Tu nombre</label>
				<input id="nombre" name="nombre" required maxlength="80" />
				<label for="responder_a">Tu correo para la respuesta</label>
				<input id="responder_a" name="responder_a" type="email" required value={data.emailUsuario} />
				<label for="motivo">Motivo</label>
				<select id="motivo" name="motivo">
					<option value="actuacion">Proponer una actuación</option>
					<option value="colaboracion">Colaborar</option>
					<option value="clases">Clases o talleres</option>
					<option value="prensa">Prensa o difusión</option>
					<option value="otro">Otro</option>
				</select>
				<label for="mensaje">Mensaje</label>
				<textarea id="mensaje" name="mensaje" rows="5" required minlength="10" maxlength="2000"></textarea>
				<button class="boton">Enviar mensaje</button>
			</form>
		{/if}
	</section>
{/if}

<style>
	.cifras {
		font-family: var(--f-mono);
	}
	.acciones {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 0.75rem 0;
	}
	.acciones form {
		display: contents;
	}
	.bio {
		white-space: pre-line;
	}
	.redes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		font-weight: 600;
	}
	section {
		margin-top: 1.5rem;
	}
	.lista {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}
	.contacto form {
		display: grid;
		gap: 0.4rem;
	}
	.contacto label {
		font-weight: 600;
		margin-top: 0.4rem;
	}
	input,
	select,
	textarea {
		width: 100%;
		min-height: 48px;
		border-radius: 12px;
		border: 1px solid var(--line);
		background: var(--bg);
		color: var(--fg);
		padding: 0.6rem 0.9rem;
		font: inherit;
	}
	.contacto button {
		justify-self: start;
		margin-top: 0.5rem;
	}
	.aviso {
		padding: 0.75rem 1rem;
		border-radius: 12px;
		background: color-mix(in srgb, var(--brisa) 20%, var(--surface));
	}
</style>
