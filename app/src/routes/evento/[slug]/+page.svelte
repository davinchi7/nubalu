<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatearFecha, formatearPrecio } from '#lib/formato.ts';
	import { markdownBasico } from '#lib/markdown.ts';
	import { NOMBRE_DISCIPLINA } from '#lib/tipos.ts';
	import { page } from '$app/state';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const evento = $derived(data.evento);
</script>

<svelte:head>
	<title>{evento.titulo} · Nubalu</title>
	{#if evento.resumen}<meta name="description" content={evento.resumen} />{/if}
	<meta property="og:title" content={evento.titulo} />
	<meta property="og:description" content={evento.resumen ?? 'Un plan en Nubalu'} />
</svelte:head>

<article>
	<p><span class="etiqueta {evento.disciplina}">{NOMBRE_DISCIPLINA[evento.disciplina]}</span></p>
	<h1>{evento.titulo}</h1>
	{#if evento.resumen}<p class="resumen">{evento.resumen}</p>{/if}

	<dl class="tarjeta datos">
		<dt>Cuándo</dt>
		<dd class="mayuscula"><time datetime={evento.inicio}>{formatearFecha(evento.inicio)}</time></dd>
		{#if evento.espacio}
			<dt>Dónde</dt>
			<dd>{evento.espacio.nombre}{#if evento.espacio.direccion}, {evento.espacio.direccion}{/if}</dd>
		{/if}
		<dt>Precio</dt>
		<dd>{formatearPrecio(evento.precio_centimos)}</dd>
		{#if evento.requiere_reserva && data.plazasLibres !== null}
			<dt>Plazas</dt>
			<dd>{data.plazasLibres > 0 ? `Quedan ${data.plazasLibres} de ${evento.aforo}` : 'Completo (hay lista de espera)'}</dd>
		{/if}
	</dl>

	{#if page.url.searchParams.has('publicado') && !form}
		<p class="aviso" role="status">
			¡Publicado! Ya lo puede ver todo el mundo. Compártelo para que llegue a más gente.
			<a href="/sugerencias?momento=tras-publicar&desde={encodeURIComponent(page.url.pathname)}">¿Qué te ha faltado al publicar?</a>
		</p>
	{/if}
	{#if form?.mensaje}
		<p class="aviso" role="status">
			{form.mensaje}
			{#if form.reservado}
				<a href="/sugerencias?momento=tras-reservar&desde={encodeURIComponent(page.url.pathname)}">¿Qué te ayudaría a ir a más planes así?</a>
			{/if}
		</p>
	{/if}

	{#if evento.requiere_reserva}
		{#if data.miReserva}
			<div class="tarjeta reserva">
				<p>
					Tienes {data.miReserva.plazas} plaza{data.miReserva.plazas > 1 ? 's' : ''}
					{data.miReserva.estado === 'confirmada' ? 'confirmadas' : 'en lista de espera'}.
				</p>
				<p class="apagado codigo">Código de entrada: {data.miReserva.codigo}</p>
				<form method="POST" action="?/cancelar" use:enhance>
					<input type="hidden" name="reserva_id" value={data.miReserva.id} />
					<button class="boton secundario">No puedo ir, liberar plaza</button>
				</form>
			</div>
		{:else}
			<form method="POST" action="?/reservar" use:enhance class="reservar">
				<input type="hidden" name="evento_id" value={evento.id} />
				<label>
					Plazas
					<select name="plazas">
						{#each [1, 2, 3, 4, 5, 6] as n (n)}<option value={n}>{n}</option>{/each}
					</select>
				</label>
				<button class="boton">Reservar</button>
			</form>
		{/if}
	{:else}
		<p class="apagado">Sin reserva: ven directamente.</p>
	{/if}

	{#if evento.programa_mano}
		<section class="programa">
			<h2>Programa de mano</h2>
			<!-- eslint-disable-next-line svelte/no-at-html-tags: markdownBasico escapa la entrada -->
			{@html markdownBasico(evento.programa_mano)}
		</section>
	{/if}

	{#if evento.obras.length}
		<section>
			<h2>Obras</h2>
			<ul>
				{#each evento.obras as { obra } (obra.slug)}
					<li><strong>{obra.titulo}</strong>{#if obra.autoria}{' · '}{obra.autoria}{/if}</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if evento.reparto.length}
		<section>
			<h2>Quién actúa</h2>
			<ul>
				{#each evento.reparto as { rol, artista } (artista.slug + rol)}
					<li><a href="/artista/{artista.slug}">{artista.nombre_artistico}</a>{#if rol}{' · '}{rol}{/if}</li>
				{/each}
			</ul>
		</section>
	{/if}
</article>

<style>
	.resumen {
		font-size: 1.15rem;
	}
	.datos {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.4rem 1rem;
		margin: 1rem 0;
	}
	dt {
		font: 500 0.85rem var(--f-mono);
		color: var(--muted);
		padding-top: 0.1rem;
	}
	dd {
		margin: 0;
	}
	.mayuscula time::first-letter {
		text-transform: uppercase;
	}
	.reservar {
		display: flex;
		gap: 0.75rem;
		align-items: end;
	}
	.reservar label {
		display: grid;
		font-size: 0.85rem;
	}
	select {
		min-height: 48px;
		border-radius: 12px;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--fg);
		padding: 0 0.75rem;
		font: inherit;
	}
	.aviso {
		padding: 0.75rem 1rem;
		border-radius: 12px;
		background: color-mix(in srgb, var(--brisa) 20%, var(--surface));
	}
	.reserva p {
		margin: 0 0 0.5rem;
	}
	.codigo {
		font: 0.8rem var(--f-mono);
		word-break: break-all;
	}
	section {
		margin-top: 1.75rem;
	}
	h2 {
		font-size: 1.4rem;
	}
	.programa :global(h3) {
		font-size: 1.1rem;
		margin-top: 1rem;
	}
</style>
