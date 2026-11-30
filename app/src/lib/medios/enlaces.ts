// Vídeos largos: se enlazan desde la cuenta del usuario y se incrustan.
export type Proveedor = 'youtube' | 'instagram' | 'tiktok' | 'vimeo';

const PATRONES: [Proveedor, RegExp][] = [
	['youtube', /^https:\/\/(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)[\w-]{6,}/],
	['instagram', /^https:\/\/(www\.)?instagram\.com\/(p|reel|tv)\/[\w-]+/],
	['tiktok', /^https:\/\/(www\.|vm\.)?tiktok\.com\//],
	['vimeo', /^https:\/\/(www\.|player\.)?vimeo\.com\/(video\/)?\d+/]
];

export function detectarProveedor(url: string): Proveedor | null {
	return PATRONES.find(([, re]) => re.test(url.trim()))?.[0] ?? null;
}
