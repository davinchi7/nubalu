/** "Dvořák al atardecer" → "dvorak-al-atardecer" */
export function aSlug(texto: string, max = 60): string {
	return (
		texto
			.normalize('NFD')
			.replace(/[̀-ͯ]/g, '')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, max)
			.replace(/-+$/, '') || 'sin-titulo'
	);
}
