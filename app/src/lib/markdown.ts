// Markdown mínimo y seguro para el programa de mano: títulos (##, ###), listas (-),
// párrafos, **negrita** y *cursiva*. Escapa todo el HTML de entrada.
const escapar = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const enLinea = (s: string) =>
	escapar(s)
		.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
		.replace(/\*(.+?)\*/g, '<em>$1</em>');

export function markdownBasico(texto: string): string {
	return texto
		.trim()
		.split(/\n{2,}/)
		.map((bloque) => {
			const lineas = bloque.split('\n');
			if (lineas.every((l) => l.startsWith('- ')))
				return `<ul>${lineas.map((l) => `<li>${enLinea(l.slice(2))}</li>`).join('')}</ul>`;
			if (bloque.startsWith('### ')) return `<h4>${enLinea(bloque.slice(4))}</h4>`;
			if (bloque.startsWith('## ')) return `<h3>${enLinea(bloque.slice(3))}</h3>`;
			return `<p>${lineas.map(enLinea).join('<br>')}</p>`;
		})
		.join('');
}
