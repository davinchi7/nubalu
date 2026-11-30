<script lang="ts">
	import FormularioFicha from '#lib/componentes/FormularioFicha.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>Nueva ficha de artista · Nubalu</title></svelte:head>

<h1>Crea tu ficha de artista</h1>
<p class="apagado">
	Tu ficha reúne tus actuaciones, tus fans y lo que opina el público. Puedes tener varias (tu grupo, tu compañía…)
	o llevar la de un hijo o hija menor.
</p>

<FormularioFicha valores={form?.valores ?? null} errores={form?.errores} mensaje={form?.mensaje} textoBoton="Crear la ficha" />
