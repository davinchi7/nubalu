import type { PageServerLoad } from './$types';
import { listarEspacios } from '#lib/server/datos.ts';

export const load: PageServerLoad = async ({ locals, url }) => {
	const soloTrueque = url.searchParams.get('trueque') === '1';
	return { soloTrueque, espacios: await listarEspacios(locals.supabase, soloTrueque) };
};
