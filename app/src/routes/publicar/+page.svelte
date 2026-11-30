<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatearFecha } from '#lib/formato.ts';
	import { NOMBRE_DISCIPLINA, type Disciplina } from '#lib/tipos.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const v = $derived(form?.valores);
	const e = $derived(form?.errores ?? {});
	const ayudas: Record<Disciplina, { claves: string }> = {
		musica: { claves: 'Qué escuchar: un tema que vuelve, un solo, un instrumento poco habitual…' },
		teatro: { claves: 'Qué mirar: un personaje, un giro, la puesta en escena…' },
		danza: { claves: 'Qué mirar: el diálogo con la música, un gesto que se repite, el espacio…' },
		otra: { claves: 'Pistas para disfrutarlo más.' }
	};

	// Estado del formulario: se inicializa con lo que se envió (si falló) y luego lo controla quien escribe.
	// svelte-ignore state_referenced_locally
	let disciplina = $state<Disciplina>((form?.valores?.disciplina as Disciplina) || 'musica');
	// svelte-ignore state_referenced_locally
	let espacio = $state(form?.valores?.espacio_id ?? '');
	// svelte-ignore state_referenced_locally
	let conReserva = $state(form?.valores?.requiere_reserva ?? false);
	let enviando = $state(false);
</script>

<svelte:head>
	<title>Publicar un plan · Nubalu</title>
</svelte:head>

<h1>Publica un plan</h1>
<p class="apagado">
	Cualquiera puede publicar. Si eres de la organización, después podrás reclamarlo para que sea oficial.
	Lo que cuentes en el programa de mano es lo que convence a la gente de ir: cuéntalo con ganas.
</p>

{#if form?.mensaje}<p class="aviso error" role="alert">{form.mensaje}</p>{/if}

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
	{#if form?.duplicados?.length}
		<section class="tarjeta duplicados" aria-live="polite">
			<h2>¿Es alguno de estos?</h2>
			<p>Ese día ya hay planes parecidos. Si es el mismo, no hace falta publicarlo otra vez.</p>
			<ul>
				{#each form.duplicados as d (d.slug)}
					<li>
						<a href="/evento/{d.slug}" target="_blank">{d.titulo}</a>
						<span class="apagado">· {formatearFecha(d.inicio)}{d.espacio ? ` · ${d.espacio}` : ''}</span>
					</li>
				{/each}
			</ul>
			<label class="casilla"><input type="checkbox" name="no_es_duplicado" value="si" required /> No, el mío es otro plan</label>
		</section>
	{/if}

	<fieldset class="tarjeta">
		<legend>Lo básico</legend>
		<label for="titulo">Título</label>
		<input id="titulo" name="titulo" required maxlength="160" value={v?.titulo ?? ''} aria-invalid={!!e.titulo} />
		{#if e.titulo}<p class="error">{e.titulo}</p>{/if}

		<span class="etiqueta-campo">Disciplina</span>
		<div class="disciplinas" role="radiogroup" aria-label="Disciplina">
			{#each Object.entries(NOMBRE_DISCIPLINA) as [clave, nombre] (clave)}
				<label class="pastilla {clave}" class:activa={disciplina === clave}>
					<input type="radio" name="disciplina" value={clave} bind:group={disciplina} />
					{nombre}
				</label>
			{/each}
		</div>
		{#if e.disciplina}<p class="error">{e.disciplina}</p>{/if}

		<div class="dos">
			<div>
				<label for="inicio">Empieza</label>
				<input id="inicio" name="inicio" type="datetime-local" required value={v?.inicio ?? ''} aria-invalid={!!e.inicio} />
				{#if e.inicio}<p class="error">{e.inicio}</p>{/if}
			</div>
			<div>
				<label for="fin">Termina <span class="apagado">(opcional)</span></label>
				<input id="fin" name="fin" type="datetime-local" value={v?.fin ?? ''} aria-invalid={!!e.fin} />
				{#if e.fin}<p class="error">{e.fin}</p>{/if}
			</div>
		</div>

		<label for="resumen">En una frase <span class="apagado">(sale en la lista de planes)</span></label>
		<input id="resumen" name="resumen" maxlength="280" value={v?.resumen ?? ''} placeholder="Lorca a un metro de distancia: cinco actrices y cuarenta sillas." />
	</fieldset>

	<fieldset class="tarjeta">
		<legend>Dónde</legend>
		<label for="espacio_id">Sitio</label>
		<select id="espacio_id" name="espacio_id" bind:value={espacio}>
			<option value="">Sin sitio fijo / por confirmar</option>
			{#each data.espacios as s (s.id)}
				<option value={s.id}>{s.nombre}{s.ciudad ? ` (${s.ciudad})` : ''}</option>
			{/each}
			<option value="nuevo">Otro sitio: lo añado yo</option>
		</select>
		{#if espacio === 'nuevo'}
			<label for="espacio_nombre">Nombre del sitio</label>
			<input id="espacio_nombre" name="espacio_nombre" required value={v?.espacio_nombre ?? ''} aria-invalid={!!e.espacio_nombre} />
			{#if e.espacio_nombre}<p class="error">{e.espacio_nombre}</p>{/if}
			<div class="dos">
				<div>
					<label for="espacio_direccion">Dirección</label>
					<input id="espacio_direccion" name="espacio_direccion" value={v?.espacio_direccion ?? ''} />
				</div>
				<div>
					<label for="espacio_ciudad">Ciudad</label>
					<input id="espacio_ciudad" name="espacio_ciudad" value={v?.espacio_ciudad ?? ''} />
				</div>
			</div>
		{/if}
	</fieldset>

	<fieldset class="tarjeta">
		<legend>Entrada</legend>
		<label for="precio">Precio en euros <span class="apagado">(vacío o 0 = gratis)</span></label>
		<input id="precio" name="precio" inputmode="decimal" value={v?.precio ?? ''} placeholder="0" aria-invalid={!!e.precio} />
		{#if e.precio}<p class="error">{e.precio}</p>{/if}

		<label class="casilla"><input type="checkbox" name="requiere_reserva" bind:checked={conReserva} /> Hay que reservar (aforo limitado)</label>
		{#if conReserva}
			<label for="aforo">Plazas disponibles</label>
			<input id="aforo" name="aforo" type="number" min="1" required value={v?.aforo ?? ''} aria-invalid={!!e.aforo} />
			{#if e.aforo}<p class="error">{e.aforo}</p>{/if}
		{/if}
	</fieldset>

	<fieldset class="tarjeta">
		<legend>Programa de mano</legend>
		<p class="apagado nota">Opcional, pero es lo que más ayuda. Puedes usar **negrita** y listas con guiones.</p>

		<label for="por_que">Por qué no deberías perdértelo</label>
		<textarea id="por_que" name="por_que" rows="4" placeholder="Lo que lo hace especial, en dos o tres frases.">{v?.por_que ?? ''}</textarea>

		<label for="claves">Claves para disfrutarlo</label>
		<textarea id="claves" name="claves" rows="4" placeholder={ayudas[disciplina].claves}>{v?.claves ?? ''}</textarea>

		<label for="quien">Quién actúa</label>
		<textarea id="quien" name="quien" rows="3" placeholder="Intérpretes, compañía, de dónde vienen…">{v?.quien ?? ''}</textarea>

		<label for="enlace_externo">Web o más información <span class="apagado">(opcional)</span></label>
		<input id="enlace_externo" name="enlace_externo" type="url" value={v?.enlace_externo ?? ''} placeholder="https://" aria-invalid={!!e.enlace_externo} />
		{#if e.enlace_externo}<p class="error">{e.enlace_externo}</p>{/if}
	</fieldset>

	<button class="boton enviar" disabled={enviando}>{enviando ? 'Publicando…' : 'Publicar el plan'}</button>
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
	input:not([type='checkbox'], [type='radio']),
	select,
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
	textarea {
		resize: vertical;
	}
	[aria-invalid='true'] {
		border-color: var(--chispa);
	}
	.dos {
		display: grid;
		gap: 0 0.75rem;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
	}
	.dos > div {
		display: grid;
		gap: 0.4rem;
	}
	.disciplinas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.pastilla {
		margin: 0;
		padding: 0.5rem 1rem;
		border-radius: 999px;
		box-shadow: inset 0 0 0 2px var(--line);
		cursor: pointer;
	}
	.pastilla input {
		position: absolute;
		opacity: 0;
	}
	.pastilla:has(input:focus-visible) {
		outline: 2px solid var(--fg);
		outline-offset: 2px;
	}
	.pastilla.activa {
		box-shadow: none;
		color: var(--noche);
	}
	.pastilla.activa.musica {
		background: var(--luz);
	}
	.pastilla.activa.teatro {
		background: var(--chispa);
		color: #fff;
	}
	.pastilla.activa.danza {
		background: var(--brisa);
	}
	.pastilla.activa.otra {
		background: var(--nube);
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
	.duplicados {
		border-color: var(--luz);
		box-shadow: inset 4px 0 0 var(--luz);
	}
	.duplicados ul {
		padding-left: 1.2rem;
	}
	.enviar {
		justify-self: start;
	}
</style>
