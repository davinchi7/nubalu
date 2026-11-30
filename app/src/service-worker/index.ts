// Service worker de la PWA: guarda la "cáscara" de la app para abrir rápido
// y mostrar una página sin conexión. Los datos (eventos) van siempre a red.
// Aquí se añadirán las notificaciones push (alarmas y avisos a fans).
import { self } from '$app/service-worker';
import { assets, immutable, prerendered } from '$app/manifest';
import { version } from '$app/env';

const CACHE = `nubalu-${version}`;
const SIN_CONEXION = '/sin-conexion';
const PRECACHE = [...immutable, ...assets, ...prerendered].map((f) => f.path);

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches
			.open(CACHE)
			.then((cache) => cache.addAll(PRECACHE))
			.then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((claves) => Promise.all(claves.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
			.then(() => self.clients.claim())
	);
});

self.addEventListener('fetch', (event) => {
	const { request } = event;
	if (request.method !== 'GET') return;
	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;

	// Archivos de la app: de la caché.
	if (PRECACHE.includes(url.pathname)) {
		event.respondWith(caches.match(request).then((r) => r ?? fetch(request)));
		return;
	}

	// Páginas: red primero; sin red, la página sin conexión.
	if (request.mode === 'navigate') {
		event.respondWith(
			fetch(request).catch(async () => (await caches.match(SIN_CONEXION)) ?? Response.error())
		);
	}
});
