import { defineEnvVars } from '@sveltejs/kit/env';

const opcional = (valor: string | undefined) => (valor ? valor : undefined);

const entero = (porDefecto: number) => (valor: string | undefined) => {
	if (!valor) return porDefecto;
	const n = Number(valor);
	if (!Number.isInteger(n) || n <= 0) throw new Error(`Se esperaba un entero positivo y llegó "${valor}"`);
	return n;
};

/**
 * Variables de entorno de la app. Ver `.env.example`.
 * Si faltan las de Supabase, la app arranca en "modo demostración" con datos de ejemplo.
 */
export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: {
		public: true,
		schema: opcional,
		description: 'URL pública de la API de Supabase, p. ej. https://api.nubalu.es'
	},
	PUBLIC_SUPABASE_KEY: {
		public: true,
		schema: opcional,
		description: 'Clave pública de Supabase (publishable key o ANON_KEY).'
	},
	PUBLIC_MEDIOS_URL: {
		public: true,
		schema: opcional,
		description: 'URL pública del bucket R2 (dominio propio), p. ej. https://medios.nubalu.es'
	},
	PUBLIC_VIDEO_MAX_SEGUNDOS: {
		public: true,
		schema: entero(60),
		description: 'Duración máxima de los vídeos cortos que se suben (segundos).'
	},
	PUBLIC_IMAGEN_MAX_LADO: {
		public: true,
		schema: entero(1600),
		description: 'Lado mayor, en píxeles, al que se reducen las fotos antes de subirlas.'
	},
	R2_ACCOUNT_ID: { schema: opcional, description: 'Id de cuenta de Cloudflare.' },
	R2_ACCESS_KEY_ID: { schema: opcional, description: 'Clave de acceso de R2 (token S3).' },
	R2_SECRET_ACCESS_KEY: { schema: opcional, description: 'Secreto de R2 (token S3).' },
	R2_BUCKET: { schema: opcional, description: 'Nombre del bucket de R2.' },
	SUBIDA_MAX_MB: {
		schema: entero(25),
		description: 'Tamaño máximo de un archivo subido, ya comprimido (MB).'
	}
});
