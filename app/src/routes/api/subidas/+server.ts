import { error, json } from '@sveltejs/kit';
import { PUBLIC_VIDEO_MAX_SEGUNDOS } from '$app/env/public';
import { SUBIDA_MAX_MB } from '$app/env/private';
import { r2Configurado, urlDeSubida } from '#lib/server/r2.ts';
import type { RequestHandler } from './$types';

const TIPOS: Record<string, { tipo: 'foto' | 'video_corto'; ext: string }> = {
	'image/webp': { tipo: 'foto', ext: 'webp' },
	'image/jpeg': { tipo: 'foto', ext: 'jpg' },
	'video/mp4': { tipo: 'video_corto', ext: 'mp4' },
	'video/webm': { tipo: 'video_corto', ext: 'webm' },
	'video/quicktime': { tipo: 'video_corto', ext: 'mov' }
};

// Pide una URL firmada para subir una foto o un vídeo corto a R2.
// Cuerpo: { contentType, bytes, duracion? }
export const POST: RequestHandler = async ({ locals, request }) => {
	if (!locals.usuario) error(401, 'Inicia sesión para subir');
	if (!r2Configurado) error(503, 'El almacenamiento de medios no está configurado');

	const { contentType, bytes, duracion } = await request.json();
	const formato = TIPOS[contentType];
	if (!formato) error(415, 'Formato no admitido');
	if (!Number.isInteger(bytes) || bytes <= 0 || bytes > SUBIDA_MAX_MB * 1024 * 1024)
		error(413, `El archivo supera ${SUBIDA_MAX_MB} MB`);
	if (formato.tipo === 'video_corto' && !(Number(duracion) > 0 && Number(duracion) <= PUBLIC_VIDEO_MAX_SEGUNDOS))
		error(400, `Los vídeos cortos pueden durar hasta ${PUBLIC_VIDEO_MAX_SEGUNDOS} s`);

	const hoy = new Date();
	const clave = `${formato.tipo}/${hoy.getUTCFullYear()}/${String(hoy.getUTCMonth() + 1).padStart(2, '0')}/${crypto.randomUUID()}.${formato.ext}`;
	return json({ clave, url: await urlDeSubida(clave, contentType, bytes), tipo: formato.tipo });
};
