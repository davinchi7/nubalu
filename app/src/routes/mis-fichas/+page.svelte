<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const MOTIVO: Record<string, string> = {
		actuacion: 'Propone una actuación',
		colaboracion: 'Quiere colaborar',
		clases: 'Clases o talleres',
		prensa: 'Prensa o difusión',
		otro: 'Otro'
	};
	const nombreFicha = (id: string) => data.fichas.find((f) => f.id === id)?.nombre_artistico ?? '';
	const fecha = (iso: string) =>
		new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }).format(new Date(iso));
	const asunto = (nombre: string) => encodeURIComponent(`Tu mensaje en Nubalu para ${nombre}`);
</script>

<svelte:head><title>Mis fichas · Nubalu</title></svelte:head>

<h1>Mis fichas de artista</h1>

{#if data.fichas.length === 0}
	<p class="apagado">Aún no tienes ninguna ficha.</p>
{:else}
	<ul class="fichas">
		{#each data.fichas as f (f.id)}
			<li class="tarjeta">
				<a href="/artista/{f.slug}"><strong>{f.nombre_artistico}</strong></a>
				{#if f.es_menor}<span class="apagado"> · menor a tu cargo</span>{/if}
				<span class="enlaces"><a href="/artista/{f.slug}/editar">Editar</a> · <a href="/artista/{f.slug}/tarjeta">Tarjeta QR</a></span>
			</li>
		{/each}
	</ul>
{/if}
<p><a class="boton secundario" href="/artista/nueva">Crear otra ficha</a></p>

<h2>Mensajes recibidos</h2>
{#if data.solicitudes.length === 0}
	<p class="apagado">Cuando alguien te escriba desde tu ficha, lo verás aquí.</p>
{:else}
	<ul class="mensajes">
		{#each data.solicitudes as s (s.id)}
			<li class="tarjeta" class:respondida={s.estado === 'respondida'}>
				<p class="cabecera-msg">
					<strong>{s.nombre}</strong> → {nombreFicha(s.artista_id)}
					<span class="apagado">· {MOTIVO[s.motivo]} · {fecha(s.creado_en)}</span>
				</p>
				<p class="texto">{s.mensaje}</p>
				<div class="botones">
					<a class="boton" href="mailto:{s.responder_a}?subject={asunto(nombreFicha(s.artista_id))}">Responder por correo</a>
					<form method="POST" action="?/estado" use:enhance>
						<input type="hidden" name="id" value={s.id} />
						{#if s.estado === 'pendiente'}
							<button class="boton secundario" name="estado" value="respondida">Marcar como respondido</button>
						{/if}
						<button class="boton secundario" name="estado" value="archivada">Archivar</button>
					</form>
				</div>
			</li>
		{/each}
	</ul>
{/if}

<style>
	ul {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}
	.fichas li {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		align-items: baseline;
	}
	.enlaces {
		margin-left: auto;
		font-size: 0.9rem;
	}
	h2 {
		margin-top: 2rem;
	}
	.cabecera-msg {
		margin: 0;
	}
	.texto {
		white-space: pre-line;
	}
	.respondida {
		opacity: 0.7;
	}
	.botones,
	.botones form {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
</style>
