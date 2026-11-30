// Comprobaciones de vídeo corto en el navegador. La recompresión a 720p se
// hará en el servidor (ffmpeg) tras la subida; ver docs/multimedia.md.

export function duracionVideo(archivo: File): Promise<number> {
	return new Promise((resolver, rechazar) => {
		const video = document.createElement('video');
		const url = URL.createObjectURL(archivo);
		video.preload = 'metadata';
		video.onloadedmetadata = () => {
			URL.revokeObjectURL(url);
			resolver(video.duration);
		};
		video.onerror = () => {
			URL.revokeObjectURL(url);
			rechazar(new Error('No se pudo leer el vídeo'));
		};
		video.src = url;
	});
}

export async function validarVideo(archivo: File, maxSegundos: number) {
	const segundos = await duracionVideo(archivo);
	if (!Number.isFinite(segundos)) throw new Error('No se pudo saber cuánto dura el vídeo');
	if (segundos > maxSegundos + 0.5)
		throw new Error(
			`El vídeo dura ${Math.round(segundos)} s y el máximo son ${maxSegundos} s. Para vídeos largos, súbelo a tu YouTube, Instagram, TikTok o Vimeo y pega el enlace.`
		);
	return Math.ceil(segundos);
}
