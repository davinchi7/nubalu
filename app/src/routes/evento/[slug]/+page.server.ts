import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { eventoPorSlug } from '#lib/server/datos.ts';

export const load: PageServerLoad = async ({ locals, params }) => {
	const { evento, plazasLibres } = await eventoPorSlug(locals.supabase, params.slug);
	if (!evento) error(404, 'No encontramos ese evento');

	// Duplicado fusionado: llevar al evento bueno.
	if ('fusionado_en' in evento && evento.fusionado_en && locals.supabase) {
		const { data } = await locals.supabase.from('eventos').select('slug').eq('id', evento.fusionado_en).single();
		if (data) redirect(308, `/evento/${data.slug}`);
	}

	let miReserva = null;
	if (locals.supabase && locals.usuario) {
		const { data } = await locals.supabase
			.from('reservas')
			.select('id, plazas, estado, codigo')
			.eq('evento_id', evento.id)
			.eq('perfil_id', locals.usuario.id)
			.neq('estado', 'cancelada')
			.maybeSingle();
		miReserva = data;
	}

	return { evento, plazasLibres, miReserva };
};

export const actions: Actions = {
	reservar: async ({ locals, request, url }) => {
		if (!locals.supabase) return fail(400, { mensaje: 'En modo demostración no se puede reservar.' });
		if (!locals.usuario) redirect(303, `/entrar?volver=${encodeURIComponent(url.pathname)}`);

		const datos = await request.formData();
		const plazas = Number(datos.get('plazas') ?? 1);
		const eventoId = String(datos.get('evento_id') ?? '');
		if (!Number.isInteger(plazas) || plazas < 1 || plazas > 10) return fail(400, { mensaje: 'Entre 1 y 10 plazas.' });

		const { data, error: e } = await locals.supabase.rpc('reservar', { p_evento: eventoId, p_plazas: plazas });
		if (e) return fail(400, { mensaje: e.message });
		return {
			reservado: true,
			mensaje:
				data.estado === 'confirmada'
					? '¡Reserva confirmada! Te esperamos.'
					: 'Aforo completo: estás en la lista de espera y te avisaremos si queda sitio.'
		};
	},

	cancelar: async ({ locals, request }) => {
		if (!locals.supabase || !locals.usuario) return fail(401, { mensaje: 'Inicia sesión.' });
		const datos = await request.formData();
		const { error: e } = await locals.supabase.rpc('cancelar_reserva', { p_reserva: String(datos.get('reserva_id')) });
		if (e) return fail(400, { mensaje: e.message });
		return { mensaje: 'Reserva cancelada. Gracias por liberar tu plaza.' };
	}
};
