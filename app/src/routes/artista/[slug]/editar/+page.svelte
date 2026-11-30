<script lang="ts">
	import FormularioFicha from '#lib/componentes/FormularioFicha.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Editar {data.ficha.valores.nombre_artistico} · Nubalu</title></svelte:head>

<p><a href="/artista/{data.ficha.slug}">← Volver a la ficha</a></p>
<h1>Editar ficha</h1>

<FormularioFicha valores={form?.valores ?? data.ficha.valores} errores={form?.errores} mensaje={form?.mensaje} textoBoton="Guardar cambios" />
