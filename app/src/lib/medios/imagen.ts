// Reduce una foto en el navegador antes de subirla: lado mayor limitado,
// formato ligero (WebP, o JPEG si el navegador no sabe) y, al volver a
// codificarla, se pierden los metadatos EXIF, incluida la ubicación GPS.

export interface ImagenReducida {
	blob: Blob;
	ancho: number;
	alto: number;
	tipo: 'image/webp' | 'image/jpeg';
}

export async function reducirImagen(archivo: File, maxLado: number, calidad = 0.82): Promise<ImagenReducida> {
	const bitmap = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
	const escala = Math.min(1, maxLado / Math.max(bitmap.width, bitmap.height));
	const ancho = Math.round(bitmap.width * escala);
	const alto = Math.round(bitmap.height * escala);

	const lienzo = document.createElement('canvas');
	lienzo.width = ancho;
	lienzo.height = alto;
	const ctx = lienzo.getContext('2d');
	if (!ctx) throw new Error('El navegador no puede procesar imágenes');
	ctx.drawImage(bitmap, 0, 0, ancho, alto);
	bitmap.close();

	for (const tipo of ['image/webp', 'image/jpeg'] as const) {
		const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, tipo, calidad));
		if (blob && blob.type === tipo) return { blob, ancho, alto, tipo };
	}
	throw new Error('No se pudo comprimir la imagen');
}
