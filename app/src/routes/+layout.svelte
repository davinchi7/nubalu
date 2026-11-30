<script lang="ts">
	import '../app.css';
	import Logo from '#lib/componentes/Logo.svelte';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const activo = (ruta: string) =>
		ruta === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(ruta);
</script>

<header class="cabecera">
	<div class="contenedor fila">
		<a href="/" aria-label="Nubalu, inicio"><Logo /></a>
		{#if data.modoDemo}<span class="demo" title="Sin Supabase configurado: datos de ejemplo">demo</span>{/if}
	</div>
</header>

<main class="contenedor">
	{@render children()}
</main>

{#if !page.url.pathname.startsWith('/sugerencias')}
	<a class="sugerir" href="/sugerencias?desde={encodeURIComponent(page.url.pathname)}">¿Qué mejorarías?</a>
{/if}

<nav class="pestanas" aria-label="Secciones">
	<a href="/" aria-current={activo('/') ? 'page' : undefined}>Planes</a>
	<a href="/espacios" aria-current={activo('/espacios') ? 'page' : undefined}>Espacios</a>
	<a href="/publicar" aria-current={activo('/publicar') ? 'page' : undefined}>Publicar</a>
	<a href="/entrar" aria-current={activo('/entrar') ? 'page' : undefined}>{data.usuario ? 'Mi cuenta' : 'Entrar'}</a>
</nav>

<style>
	.cabecera {
		position: sticky;
		top: 0;
		z-index: 2;
		background: color-mix(in srgb, var(--bg) 88%, transparent);
		backdrop-filter: blur(8px);
		border-bottom: 1px solid var(--line);
		padding-top: env(safe-area-inset-top);
	}
	.fila {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 56px;
	}
	.fila a {
		display: flex;
	}
	.demo {
		font: 500 0.75rem var(--f-mono);
		padding: 0.1rem 0.5rem;
		border-radius: 999px;
		background: var(--luz);
		color: var(--noche);
	}
	main {
		padding-block: 1.25rem calc(128px + env(safe-area-inset-bottom));
	}
	/* Siempre a mano, sin tapar contenido: pequeño y sobre la barra inferior. */
	.sugerir {
		position: fixed;
		right: 12px;
		bottom: calc(68px + env(safe-area-inset-bottom));
		z-index: 3;
		padding: 0.45rem 0.9rem;
		border-radius: 999px;
		background: var(--noche);
		color: var(--nube);
		font: 600 0.85rem var(--f-body);
		text-decoration: none;
		box-shadow: var(--sombra);
	}
	@media (prefers-color-scheme: dark) {
		.sugerir {
			background: var(--nube);
			color: var(--noche);
		}
	}
	.pestanas {
		position: fixed;
		inset: auto 0 0 0;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		background: var(--surface);
		border-top: 1px solid var(--line);
		padding-bottom: env(safe-area-inset-bottom);
	}
	.pestanas a {
		display: grid;
		place-items: center;
		min-height: 56px;
		font-weight: 600;
		font-size: 0.9rem;
		text-decoration: none;
		color: var(--muted);
	}
	.pestanas a[aria-current='page'] {
		color: var(--fg);
		box-shadow: inset 0 3px 0 var(--chispa);
	}
</style>
