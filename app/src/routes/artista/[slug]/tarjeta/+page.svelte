<script lang="ts">
	import Logo from '#lib/componentes/Logo.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>Tarjeta de {data.nombre} · Nubalu</title></svelte:head>

<p class="no-imprimir apagado">
	Imprímela, ponla en tu atril o en el cartel, o enséñala en el móvil al terminar: quien la escanee llega a tu ficha y
	puede hacerse fan o escribirte.
</p>

<article class="tarjeta-qr">
	<p class="arriba">Contáctame en</p>
	<div class="logo"><Logo alto={34} /></div>
	<!-- eslint-disable-next-line svelte/no-at-html-tags: SVG generado por la librería qrcode -->
	<div class="qr" aria-label="Código QR de la ficha">{@html data.qr}</div>
	<h1>{data.nombre}</h1>
	{#if data.roles.length}<p class="roles">{data.roles.join(' · ')}</p>{/if}
	<p class="enlace">{data.enlace.replace(/^https?:\/\//, '')}</p>
</article>

<p class="no-imprimir botones">
	<button class="boton" onclick={() => window.print()}>Imprimir</button>
</p>

<style>
	.tarjeta-qr {
		max-width: 360px;
		margin: 1rem auto;
		padding: 1.5rem;
		border-radius: 24px;
		background: #fff;
		color: var(--noche);
		--logo: var(--noche);
		text-align: center;
		box-shadow: var(--sombra);
		border: 1px solid #dcdff0;
	}
	.arriba {
		margin: 0;
		font: 500 0.85rem var(--f-mono);
	}
	.logo {
		display: flex;
		justify-content: center;
		margin: 0.25rem 0 1rem;
	}
	.qr :global(svg) {
		width: 100%;
		height: auto;
		display: block;
	}
	h1 {
		margin: 1rem 0 0.25rem;
		font-size: 1.6rem;
	}
	.roles {
		margin: 0;
	}
	.enlace {
		margin: 0.75rem 0 0;
		font: 0.8rem var(--f-mono);
		word-break: break-all;
	}
	.botones {
		text-align: center;
	}
	@media print {
		:global(.cabecera),
		:global(.pestanas),
		:global(.sugerir),
		.no-imprimir {
			display: none !important;
		}
		.tarjeta-qr {
			box-shadow: none;
		}
	}
</style>
