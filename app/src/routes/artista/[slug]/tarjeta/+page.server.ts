import { error } from '@sveltejs/kit';
import QRCode from 'qrcode';
import type { PageServerLoad } from './$types';
import { artistaPorSlug } from '#lib/server/datos.ts';

export const load: PageServerLoad = async ({ locals, params, url }) => {
	const { artista } = await artistaPorSlug(locals.supabase, params.slug);
	if (!artista) error(404, 'No encontramos esa ficha de artista');
	const enlace = `${url.origin}/artista/${artista.slug}`;
	const qr = await QRCode.toString(`${enlace}?desde=qr`, {
		type: 'svg',
		margin: 0,
		errorCorrectionLevel: 'M',
		color: { dark: '#1F2357', light: '#0000' }
	});
	return { nombre: artista.nombre_artistico, roles: artista.roles, enlace, qr };
};
