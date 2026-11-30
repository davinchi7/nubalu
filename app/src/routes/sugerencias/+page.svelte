<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const PREGUNTAS: Record<string, string> = {
		'tras-reservar': '¿Qué te ayudaría a descubrir y reservar más planes como este?',
		'tras-publicar': '¿Qué te ha faltado o sobrado al publicar tu plan?',
		boton: '¿Qué necesitas o qué mejorarías de Nubalu?'
	};
	const pregunta = $derived(PREGUNTAS[data.momento] ?? PREGUNTAS.boton);
</script>

<svelte:head><title>Tu sugerencia · Nubalu</title></svelte:head>

{#if form?.enviada}
	<h1>¡Gracias!</h1>
	<p>Leemos todas las sugerencias. Nubalu se hace entre todos y la tuya cuenta.</p>
	<p><a class="boton secundario" href={data.desde ?? '/'}>Volver</a></p>
{:else}
	<h1>{pregunta}</h1>
	<p class="apagado">Lo que sea: algo que no encuentras, algo que sobra, una idea. Escríbelo como te salga.</p>

	<form method="POST" use:enhance class="tarjeta">
		<input type="hidden" name="pagina" value={data.desde ?? ''} />
		<input type="hidden" name="momento" value={data.momento} />
		<label for="texto" class="solo-lectores">Tu sugerencia</label>
		<!-- svelte-ignore a11y_autofocus -->
		<textarea id="texto" name="texto" rows="7" required maxlength="3000" autofocus placeholder="Me gustaría que…">{form?.texto ?? ''}</textarea>
		<label for="responder_a">Tu correo <span class="apagado">(opcional, por si quieres que te contestemos)</span></label>
		<input id="responder_a" name="responder_a" type="email" value={data.email} />
		{#if form?.mensaje}<p class="error" role="alert">{form.mensaje}</p>{/if}
		<button class="boton">Enviar sugerencia</button>
	</form>
{/if}

<style>
	form {
		display: grid;
		gap: 0.5rem;
		margin-top: 1rem;
	}
	label {
		font-weight: 600;
		margin-top: 0.4rem;
	}
	textarea,
	input {
		width: 100%;
		min-height: 48px;
		border-radius: 12px;
		border: 1px solid var(--line);
		background: var(--bg);
		color: var(--fg);
		padding: 0.6rem 0.9rem;
		font: inherit;
	}
	button {
		justify-self: start;
		margin-top: 0.5rem;
	}
	.error {
		color: var(--chispa);
		margin: 0;
	}
</style>
