<script lang="ts">
	import TarjetaEvento from '#lib/componentes/TarjetaEvento.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Nubalu · planes de música, teatro y danza</title>
</svelte:head>

<section class="intro">
	<h1>Lo que cae hoy de la nube</h1>
	<p class="apagado">Música, teatro y danza gratis o casi gratis, cerca de ti.</p>
	<p><a class="boton secundario" href="/publicar">¿Conoces un plan? Publícalo</a></p>
</section>

{#if data.eventos.length === 0}
	<p class="tarjeta">Todavía no hay planes a la vista. ¿Conoces alguno? <a href="/publicar">Publícalo</a> y lo verá todo el mundo.</p>
{:else}
	<ul class="lista">
		{#each data.eventos as evento (evento.id)}
			<li><TarjetaEvento {evento} /></li>
		{/each}
	</ul>
{/if}

<style>
	.intro {
		margin-bottom: 1.25rem;
	}
	.intro p {
		margin: 0;
	}
	.lista {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 0.75rem;
	}
</style>
