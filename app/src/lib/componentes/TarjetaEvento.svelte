<script lang="ts">
	import { formatearFecha, formatearPrecio } from '#lib/formato.ts';
	import { NOMBRE_DISCIPLINA, type Evento } from '#lib/tipos.ts';

	let { evento }: { evento: Evento } = $props();
</script>

<article class="tarjeta">
	<a href="/evento/{evento.slug}" class="enlace">
		<div class="cabecera">
			<span class="etiqueta {evento.disciplina}">{NOMBRE_DISCIPLINA[evento.disciplina]}</span>
			<span class="precio">{formatearPrecio(evento.precio_centimos)}</span>
		</div>
		<h2>{evento.titulo}</h2>
		{#if evento.resumen}<p>{evento.resumen}</p>{/if}
		<p class="apagado cuando">
			<time datetime={evento.inicio}>{formatearFecha(evento.inicio)}</time>
			{#if evento.espacio}· {evento.espacio.nombre}{/if}
		</p>
	</a>
</article>

<style>
	.enlace {
		text-decoration: none;
		display: block;
	}
	.cabecera {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.5rem;
	}
	.precio {
		font: 500 0.9rem var(--f-mono);
	}
	h2 {
		font-size: 1.35rem;
	}
	p {
		margin: 0.25rem 0 0;
	}
	.cuando {
		font-size: 0.9rem;
		margin-top: 0.5rem;
	}
	.cuando time::first-letter {
		text-transform: uppercase;
	}
</style>
