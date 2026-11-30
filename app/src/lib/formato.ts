const fecha = new Intl.DateTimeFormat('es-ES', {
	weekday: 'long',
	day: 'numeric',
	month: 'long',
	hour: '2-digit',
	minute: '2-digit',
	timeZone: 'Europe/Madrid'
});

export const formatearFecha = (iso: string) => fecha.format(new Date(iso));

export const formatearPrecio = (centimos: number) =>
	centimos === 0
		? 'Gratis'
		: new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(centimos / 100);
