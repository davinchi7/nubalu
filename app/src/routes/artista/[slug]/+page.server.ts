import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { artistaPorSlug } from '#lib/server/datos.ts';

export const load: PageServerLoad = async ({ locals, params }) => {
	const datos = await artistaPorSlug(locals.supabase, params.slug);
	if (!datos.artista) error(404, 'No encontramos esa ficha de artista');
	return { ...datos, artista: datos.artista };
};
