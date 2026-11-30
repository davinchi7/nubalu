<script lang="ts">
	import { PUBLIC_IMAGEN_MAX_LADO, PUBLIC_VIDEO_MAX_SEGUNDOS } from '$app/env/public';
	import { reducirImagen } from '#lib/medios/imagen.ts';
	import { validarVideo } from '#lib/medios/video.ts';
	import { detectarProveedor } from '#lib/medios/enlaces.ts';

	let estado = $state('');
	let error = $state('');
	let enlace = $state('');
	const proveedor = $derived(enlace ? detectarProveedor(enlace) : null);

	const kb = (n: number) => `${Math.round(n / 1024)} KB`;

	async function subir(blob: Blob, duracion?: number) {
		const r = await fetch('/api/subidas', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ contentType: blob.type, bytes: blob.size, duracion })
		});
		if (!r.ok) throw new Error((await r.json().catch(() => null))?.message ?? `Error ${r.status}`);
		const { url, clave } = await r.json();
		const put = await fetch(url, { method: 'PUT', body: blob, headers: { 'content-type': blob.type } });
		if (!put.ok) throw new Error('La subida falló');
		return clave as string;
	}

	async function elegir(e: Event) {
		const archivo = (e.currentTarget as HTMLInputElement).files?.[0];
		if (!archivo) return;
		error = '';
		estado = 'Preparando…';
		try {
			if (archivo.type.startsWith('image/')) {
				const img = await reducirImagen(archivo, PUBLIC_IMAGEN_MAX_LADO);
				estado = `Foto reducida de ${kb(archivo.size)} a ${kb(img.blob.size)} (${img.ancho}×${img.alto}, sin ubicación GPS). Subiendo…`;
				const clave = await subir(img.blob);
				estado = `Foto subida: ${clave}`;
			} else if (archivo.type.startsWith('video/')) {
				const segundos = await validarVideo(archivo, PUBLIC_VIDEO_MAX_SEGUNDOS);
				estado = `Vídeo de ${segundos} s. Subiendo…`;
				const clave = await subir(archivo, segundos);
				estado = `Vídeo subido: ${clave}`;
			} else {
				throw new Error('Solo fotos o vídeos');
			}
		} catch (err) {
			estado = '';
			error = err instanceof Error ? err.message : String(err);
		}
	}
</script>

<svelte:head>
	<title>Subir · Nubalu</title>
</svelte:head>

<h1>Comparte lo que viste</h1>
<p class="apagado">
	Fotos y vídeos cortos (hasta {PUBLIC_VIDEO_MAX_SEGUNDOS} s) se guardan en Nubalu. Las fotos se reducen en tu
	móvil antes de subir para ahorrar datos y espacio.
</p>

<div class="tarjeta bloque">
	<label for="archivo"><strong>Foto o vídeo corto</strong></label>
	<input id="archivo" type="file" accept="image/*,video/*" onchange={elegir} />
	{#if estado}<p role="status">{estado}</p>{/if}
	{#if error}<p class="error" role="alert">{error}</p>{/if}
</div>

<div class="tarjeta bloque">
	<label for="enlace"><strong>Vídeo largo</strong> desde tu cuenta</label>
	<input id="enlace" type="url" placeholder="https://youtube.com/…" bind:value={enlace} />
	{#if enlace}
		<p class={proveedor ? '' : 'error'}>
			{proveedor ? `Enlace de ${proveedor}: se mostrará incrustado.` : 'Admitimos YouTube, Instagram, TikTok y Vimeo.'}
		</p>
	{/if}
</div>

<style>
	.bloque {
		display: grid;
		gap: 0.5rem;
		margin-top: 1rem;
	}
	input[type='url'] {
		min-height: 48px;
		border-radius: 12px;
		border: 1px solid var(--line);
		background: var(--bg);
		color: var(--fg);
		padding: 0 0.9rem;
		font: inherit;
	}
	p {
		margin: 0;
	}
	.error {
		color: var(--chispa);
	}
</style>
