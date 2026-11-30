<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Espacios · Nubalu</title>
</svelte:head>

<h1>Espacios</h1>
<p class="apagado">Salas, patios y cafés donde pasan cosas. Algunos ceden sitio para ensayar o actuar a cambio de actuaciones.</p>

<p class="filtros">
	<a class="boton secundario" href="/espacios" aria-current={!data.soloTrueque ? 'true' : undefined}>Todos</a>
	<a class="boton secundario" href="/espacios?trueque=1" aria-current={data.soloTrueque ? 'true' : undefined}>Por trueque</a>
</p>

<ul class="lista">
	{#each data.espacios as e (e.id)}
		<li class="tarjeta">
			<h2>{e.nombre}</h2>
			<p class="apagado">{[e.direccion, e.ciudad].filter(Boolean).join(', ')}</p>
			{#if e.descripcion}<p>{e.descripcion}</p>{/if}
			{#if e.ofrece_trueque}
				<p class="trueque"><strong>Trueque:</strong> {e.condiciones_trueque ?? 'Pregunta condiciones.'}</p>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.filtros {
		display: flex;
		gap: 0.5rem;
	}
	.filtros [aria-current] {
		background: var(--noche);
		color: var(--nube);
		box-shadow: none;
	}
	.lista {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}
	h2 {
		font-size: 1.25rem;
	}
	p {
		margin: 0.25rem 0 0;
	}
	.trueque {
		margin-top: 0.75rem;
		padding: 0.5rem 0.75rem;
		border-radius: 12px;
		background: color-mix(in srgb, var(--brisa) 18%, var(--surface));
	}
</style>
