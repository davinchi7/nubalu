# Nubalu

**Música, teatro y danza gratis o casi gratis, cerca de ti.**

Nubalu es una aplicación web (PWA) y una red comunitaria para dar público a los
eventos culturales de bajo coste que tienen calidad pero poca visibilidad. Trabaja
en dos líneas: **más visibilidad** (agenda abierta, avisos a fans, compartir en
redes) y **más valor percibido** (programa de mano, fichas de artista, opiniones
del público). Proyecto sin ánimo de lucro.

## Qué hay en este repositorio

| Carpeta | Contenido |
| --- | --- |
| [`app/`](app/) | La aplicación: SvelteKit + TypeScript, PWA (manifest y service worker). Capacitor se añadirá aquí para Android/iOS. |
| [`supabase/`](supabase/) | Base de datos: migraciones SQL, datos de ejemplo y configuración para desarrollo local. |
| [`infra/`](infra/) | Servidor: capa de Docker Compose sobre Supabase autoalojado, Caddy (HTTPS) y scripts de instalación, migración y copias. |
| [`marca/`](marca/) | Logos, icono de app y libro de estilo. |
| [`docs/`](docs/) | Arquitectura, multimedia y decisiones. |

## Probar la app en tu ordenador

Necesitas [Node.js 22](https://nodejs.org) o superior.

```sh
cd app
npm install
npm run dev
```

Abre <http://localhost:5173>. Sin configurar nada, la app arranca en **modo
demostración** con eventos de ejemplo (verás la etiqueta «demo» arriba).

### Con base de datos local

Necesitas además [Docker](https://docs.docker.com/get-docker/).

```sh
# en la raíz del repositorio
npx supabase start        # levanta Supabase en local y aplica migraciones + datos de ejemplo
cd app
cp .env.example .env      # pega en PUBLIC_SUPABASE_KEY la "Publishable key" que imprimió el comando anterior
npm run dev
```

- Panel de la base de datos (Studio): <http://127.0.0.1:54323>
- Correos de prueba (enlaces para entrar): <http://127.0.0.1:54324>
- Para volver a empezar desde cero: `npx supabase db reset`
- Para crear una migración nueva: `npx supabase migration new nombre_en_minusculas`

## Desplegar en un servidor Linux

Pensado para un VPS con Debian/Ubuntu (2 CPU y 4 GB de RAM como mínimo; 8 GB
recomendados para miles de usuarios) y un dominio, por ejemplo `nubalu.es`.

**1. DNS.** Crea registros A (y AAAA si hay IPv6) para `nubalu.es`, `www.nubalu.es`
y `api.nubalu.es` apuntando a la IP del servidor. Si usas Cloudflare, déjalos de
momento en «solo DNS» (nube gris).

**2. Instalar.** En el servidor:

```sh
git clone https://github.com/davinchi7/nubalu.git
cd nubalu
sh infra/instalar.sh nubalu.es correo-para-avisos@ejemplo.org
```

Descarga Supabase autoalojado (versión fijada), instala Docker si falta, genera
contraseñas y claves en `infra/supabase/.env` y añade la app y Caddy.

**3. Correo.** Edita `infra/supabase/.env` y rellena `SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER`, `SMTP_PASS`, `SMTP_ADMIN_EMAIL` y `SMTP_SENDER_NAME` con un
proveedor de correo (Brevo, Mailjet, Amazon SES…). Sin esto no llegan los enlaces
para entrar. Si vas a subir fotos y vídeos, rellena también `R2_*` (ver
[docs/multimedia.md](docs/multimedia.md)).

**4. Arrancar y crear las tablas.**

```sh
sh infra/scripts/arrancar.sh
sh infra/scripts/migrar.sh
```

Caddy pide los certificados HTTPS solo. Ya puedes abrir:

- La app: `https://nubalu.es`
- El panel de administración (Studio): `https://api.nubalu.es` (usuario y
  contraseña en `DASHBOARD_USERNAME` / `DASHBOARD_PASSWORD` del `.env`; también
  con `sh infra/supabase/run.sh secrets`)

**5. Cortafuegos.** Abre solo 22, 80 y 443 (`ufw allow OpenSSH && ufw allow 80,443/tcp && ufw enable`).
La capa de Nubalu ya evita que la API y la base de datos queden expuestas: la
base de datos solo escucha en `127.0.0.1`. Ojo: Docker se salta `ufw` para los
puertos que publica, por eso no publicamos ninguno más.

**6. Cloudflare (caché y protección).** Cuando HTTPS funcione, activa el proxy
(nube naranja) en los tres registros y pon SSL/TLS en **Full (strict)**. La caché
de Cloudflare sirve los archivos estáticos de la app (llevan nombres con hash);
las páginas y la API siguen yendo al servidor.

**7. Copias de seguridad.** Programa una copia diaria:

```sh
crontab -e
# 15 4 * * * sh /ruta/a/nubalu/infra/scripts/copia-seguridad.sh
```

Las copias quedan en `infra/copias/`. Llévalas también fuera del servidor (por
ejemplo, a R2).

### Actualizar

```sh
git pull
sh infra/scripts/migrar.sh     # si hay migraciones nuevas
sh infra/scripts/arrancar.sh   # reconstruye la app y reinicia lo que cambió
```

Para actualizar Supabase, sigue su guía con `infra/supabase/update.sh` y prueba
antes en local.

## Tecnología

- **App:** [SvelteKit](https://svelte.dev/docs/kit) con TypeScript, servidor Node (`adapter-node`), PWA con service worker propio.
- **Datos y cuentas:** [Supabase](https://supabase.com/docs/guides/self-hosting) autoalojado (PostgreSQL, Auth, API REST, Realtime) con seguridad por filas (RLS).
- **Servidor:** Docker Compose + [Caddy](https://caddyserver.com) (HTTPS automático) detrás de Cloudflare.
- **Multimedia:** fotos y vídeos cortos en Cloudflare R2; vídeos largos enlazados desde YouTube, Instagram, TikTok o Vimeo.
- **Mapas (próximamente):** OpenStreetMap con MapLibre.
- **Móvil (más adelante):** Capacitor, con el mismo código.

Más detalle en [docs/arquitectura.md](docs/arquitectura.md).

## Licencia

[AGPL-3.0](LICENSE) (propuesta, pendiente de confirmar): cualquiera puede usar,
estudiar y mejorar Nubalu, y quien lo ofrezca como servicio debe compartir sus
cambios. La marca (nombre y logos de [`marca/`](marca/)) no se incluye en la licencia
del código.
