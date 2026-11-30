// Las fechas se escriben en hora de Madrid (input datetime-local) y se guardan en UTC.
export const ZONA = 'Europe/Madrid';

/** Minutos que la zona va por delante de UTC en ese instante (60 en invierno, 120 en verano). */
function desfaseMinutos(instante: number, zona = ZONA): number {
	const partes = Object.fromEntries(
		new Intl.DateTimeFormat('en-US', {
			timeZone: zona,
			hourCycle: 'h23',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit'
		})
			.formatToParts(new Date(instante))
			.map((p) => [p.type, p.value])
	);
	const comoUtc = Date.UTC(+partes.year, +partes.month - 1, +partes.day, +partes.hour, +partes.minute, +partes.second);
	return Math.round((comoUtc - instante) / 60_000);
}

/** "2026-12-02T19:00" (hora de Madrid) → ISO en UTC, o null si no es válida. */
export function localAIso(valor: string, zona = ZONA): string | null {
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(valor);
	if (!m) return null;
	const comoUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
	let instante = comoUtc - desfaseMinutos(comoUtc, zona) * 60_000;
	// Segunda pasada por si cruzamos un cambio de hora.
	instante = comoUtc - desfaseMinutos(instante, zona) * 60_000;
	return new Date(instante).toISOString();
}

/** ISO → "2026-12-02" en hora de Madrid (para comparar días). */
export function diaLocal(iso: string, zona = ZONA): string {
	return new Intl.DateTimeFormat('en-CA', { timeZone: zona }).format(new Date(iso));
}
