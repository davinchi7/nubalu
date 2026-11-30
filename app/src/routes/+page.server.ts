import type { PageServerLoad } from './$types';
import { proximosEventos } from '#lib/server/datos.ts';

export const load: PageServerLoad = async ({ locals }) => ({
	eventos: await proximosEventos(locals.supabase)
});
