// Cloudflare R2 es compatible con S3: firmamos URLs de subida directa desde
// el navegador para que los archivos no pasen por nuestro servidor.
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { R2_ACCESS_KEY_ID, R2_ACCOUNT_ID, R2_BUCKET, R2_SECRET_ACCESS_KEY } from '$app/env/private';

export const r2Configurado = Boolean(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET);

let cliente: S3Client | null = null;

function obtenerCliente() {
	cliente ??= new S3Client({
		region: 'auto',
		endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
		credentials: { accessKeyId: R2_ACCESS_KEY_ID!, secretAccessKey: R2_SECRET_ACCESS_KEY! }
	});
	return cliente;
}

export async function urlDeSubida(clave: string, contentType: string, bytes: number) {
	const comando = new PutObjectCommand({
		Bucket: R2_BUCKET!,
		Key: clave,
		ContentType: contentType,
		ContentLength: bytes,
		CacheControl: 'public, max-age=31536000, immutable'
	});
	return getSignedUrl(obtenerCliente(), comando, { expiresIn: 600 });
}
