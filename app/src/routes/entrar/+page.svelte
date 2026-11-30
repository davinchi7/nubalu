<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Entrar · Nubalu</title>
</svelte:head>

{#if data.usuario}
	<h1>Mi cuenta</h1>
	<p>Has entrado como <strong>{data.usuario.email}</strong>.</p>
	<p class="acciones">
		<a class="boton" href="/publicar">Publicar un plan</a>
		<a class="boton secundario" href="/mis-fichas">Mis fichas de artista</a>
		<a class="boton secundario" href="/artista/nueva">Crear ficha de artista</a>
		<a class="boton secundario" href="/subir">Subir fotos o vídeos</a>
	</p>
	<form method="POST" action="?/salir"><button class="boton secundario">Salir</button></form>
{:else if form?.enviado}
	<h1>Mira tu correo</h1>
	<p>Te hemos enviado un enlace a <strong>{form.email}</strong>. Ábrelo en este dispositivo para entrar.</p>
{:else}
	<h1>Entra en Nubalu</h1>
	<p class="apagado">Sin contraseñas: te mandamos un enlace al correo. Las cuentas son para mayores de 18; las fichas de artistas menores las lleva su madre, padre o tutor.</p>
	<form method="POST" action="?/enlace" use:enhance class="tarjeta formulario">
		<input type="hidden" name="volver" value={data.volver} />
		<label for="email">Correo electrónico</label>
		<input id="email" name="email" type="email" autocomplete="email" required value={form?.email ?? ''} />
		{#if form?.mensaje}<p class="error" role="alert">{form.mensaje}</p>{/if}
		<button class="boton">Enviarme el enlace</button>
	</form>
{/if}

<style>
	.acciones {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.formulario {
		display: grid;
		gap: 0.6rem;
		margin-top: 1rem;
	}
	input {
		min-height: 48px;
		border-radius: 12px;
		border: 1px solid var(--line);
		background: var(--bg);
		color: var(--fg);
		padding: 0 0.9rem;
		font: inherit;
	}
	.error {
		color: var(--chispa);
		margin: 0;
	}
</style>
