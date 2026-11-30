<script lang="ts">
	import { enhance } from '$app/forms';
	import { NOMBRE_DISCIPLINA } from '#lib/tipos.ts';
	import type { ValoresFicha } from '#lib/server/artistas.ts';

	let {
		valores,
		errores = {},
		mensaje = null,
		textoBoton
	}: {
		valores: ValoresFicha | null;
		errores?: Record<string, string | undefined>;
		mensaje?: string | null;
		textoBoton: string;
	} = $props();

	// svelte-ignore state_referenced_locally
	let esMenor = $state(valores?.es_menor ?? false);
	let enviando = $state(false);
	const redes: [string, string][] = [
		['web', 'Web'],
		['instagram', 'Instagram'],
		['youtube', 'YouTube'],
		['tiktok', 'TikTok'],
		['spotify', 'Spotify']
	];
</script>

{#if mensaje}<p class="aviso" role="alert">{mensaje}</p>{/if}

<form
	method="POST"
	use:enhance={() => {
		enviando = true;
		return async ({ update }) => {
			await update({ reset: false });
			enviando = false;
		};
	}}
>
	<fieldset class="tarjeta">
		<legend>Tu ficha</legend>
		<label for="nombre_artistico">Nombre artístico</label>
		<input id="nombre_artistico" name="nombre_artistico" required maxlength="120" value={valores?.nombre_artistico ?? ''} aria-invalid={!!errores.nombre_artistico} />
		{#if errores.nombre_artistico}<p class="error">{errores.nombre_artistico}</p>{/if}

		<span class="etiqueta-campo">Disciplinas</span>
		<div class="opciones">
			{#each Object.entries(NOMBRE_DISCIPLINA) as [clave, nombre] (clave)}
				<label class="casilla"><input type="checkbox" name="disciplinas" value={clave} checked={valores?.disciplinas.includes(clave)} /> {nombre}</label>
			{/each}
		</div>
		{#if errores.disciplinas}<p class="error">{errores.disciplinas}</p>{/if}

		<label for="roles">Qué haces <span class="apagado">(separado por comas)</span></label>
		<input id="roles" name="roles" value={valores?.roles ?? ''} placeholder="violín, composición, dirección" />

		<label for="ciudad">Ciudad</label>
		<input id="ciudad" name="ciudad" value={valores?.ciudad ?? ''} />

		<label for="bio">Presentación</label>
		<textarea id="bio" name="bio" rows="5" placeholder="Quién eres, qué te mueve, dónde te has formado…">{valores?.bio ?? ''}</textarea>
	</fieldset>

	<fieldset class="tarjeta">
		<legend>Enlaces</legend>
		{#each redes as [red, nombre] (red)}
			<label for="enlace_{red}">{nombre}</label>
			<input id="enlace_{red}" name="enlace_{red}" type="url" placeholder="https://" value={valores?.enlaces[red as keyof ValoresFicha['enlaces']] ?? ''} />
		{/each}
		{#if errores.enlaces}<p class="error">{errores.enlaces}</p>{/if}
	</fieldset>

	<fieldset class="tarjeta">
		<legend>Contacto privado</legend>
		<p class="apagado nota">
			Nadie lo ve. Con «Contáctame en Nubalu» la gente te escribe desde tu ficha y tú decides a quién respondes.
		</p>
		<label for="email">Correo</label>
		<input id="email" name="email" type="email" value={valores?.email ?? ''} aria-invalid={!!errores.email} />
		{#if errores.email}<p class="error">{errores.email}</p>{/if}
		<label for="telefono">Teléfono</label>
		<input id="telefono" name="telefono" type="tel" value={valores?.telefono ?? ''} />
	</fieldset>

	<fieldset class="tarjeta">
		<legend>Visibilidad</legend>
		<label class="casilla"><input type="checkbox" name="es_menor" bind:checked={esMenor} /> Es la ficha de una persona menor de 18 años</label>
		{#if esMenor}
			<p class="nota">
				La ficha la gestionas tú y respondes de lo que se publique. No aparecerá en el buscador de artistas y los
				mensajes te llegarán a ti.
			</p>
			<label class="casilla"><input type="checkbox" name="confirma_tutela" checked={valores?.confirma_tutela} /> Soy su madre, padre o tutor legal</label>
			{#if errores.confirma_tutela}<p class="error">{errores.confirma_tutela}</p>{/if}
		{:else}
			<label class="casilla"><input type="checkbox" name="visible_en_buscador" checked={valores?.visible_en_buscador ?? true} /> Aparecer en el buscador de músicos, actores y bailarines</label>
		{/if}
	</fieldset>

	<button class="boton" disabled={enviando}>{enviando ? 'Guardando…' : textoBoton}</button>
</form>

<style>
	form {
		display: grid;
		gap: 1rem;
		margin-top: 1rem;
	}
	fieldset {
		display: grid;
		gap: 0.4rem;
		margin: 0;
	}
	legend {
		font: 700 1.1rem var(--f-display);
		padding: 0 0.25rem;
	}
	label,
	.etiqueta-campo {
		font-weight: 600;
		font-size: 0.95rem;
		margin-top: 0.5rem;
	}
	input:not([type='checkbox']),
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
	[aria-invalid='true'] {
		border-color: var(--chispa);
	}
	.opciones {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1rem;
	}
	.casilla {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		font-weight: 500;
	}
	.casilla input {
		width: 20px;
		height: 20px;
		flex: none;
	}
	.nota {
		margin: 0;
		font-size: 0.9rem;
	}
	.error {
		color: var(--chispa);
		margin: 0;
		font-size: 0.9rem;
	}
	.aviso {
		padding: 0.75rem 1rem;
		border-radius: 12px;
		background: color-mix(in srgb, var(--chispa) 15%, var(--surface));
	}
	button {
		justify-self: start;
	}
</style>
