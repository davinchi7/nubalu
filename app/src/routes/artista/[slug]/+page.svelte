<script lang="ts">
	import TarjetaEvento from '#lib/componentes/TarjetaEvento.svelte';
	import { NOMBRE_DISCIPLINA } from '#lib/tipos.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const a = $derived(data.artista);
</script>

<svelte:head>
	<title>{a.nombre_artistico} · Nubalu</title>
</svelte:head>

<header class="ficha">
	<p>
		{#each a.disciplinas as d (d)}<span class="etiqueta {d}">{NOMBRE_DISCIPLINA[d]}</span>{' '}{/each}
	</p>
	<h1>{a.nombre_artistico}</h1>
	{#if a.roles.length}<p class="apagado">{a.roles.join(' · ')}{#if a.ciudad} · {a.ciudad}{/if}</p>{/if}
	<p class="cifras"><strong>{data.fans}</strong> fans · <strong>{a.puntos}</strong> puntos del público</p>
	{#if a.bio}<p>{a.bio}</p>{/if}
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

<style>
	.cifras {
		font-family: var(--f-mono);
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
</style>
