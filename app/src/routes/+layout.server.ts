import type { LayoutServerLoad } from './$types';
import { supabaseConfigurado } from '#lib/supabase.ts';

export const load: LayoutServerLoad = ({ locals }) => ({
	usuario: locals.usuario ? { id: locals.usuario.id, email: locals.usuario.email ?? null } : null,
	modoDemo: !supabaseConfigurado
});
