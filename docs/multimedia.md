# Multimedia

Decidido para ahorrar espacio y costes:

| Qué | Dónde | Cómo |
| --- | --- | --- |
| Fotos | Cloudflare R2 | Se reducen **en el móvil** antes de subir: lado mayor 1600 px (`PUBLIC_IMAGEN_MAX_LADO`), WebP (o JPEG), sin metadatos EXIF ni ubicación GPS. |
| Vídeos cortos | Cloudflare R2 | Duración máxima configurable (`PUBLIC_VIDEO_MAX_SEGUNDOS`, 60 s por defecto, **pendiente de confirmar**). Se comprueba en el navegador y en el servidor. |
| Vídeos largos | Cuenta del usuario | Se pega el enlace de YouTube, Instagram, TikTok o Vimeo y se incrusta. No ocupan espacio en Nubalu. |

## Subida

1. El navegador comprime la foto (o comprueba la duración del vídeo).
2. Pide a `POST /api/subidas` una URL firmada (válida 10 minutos). El servidor
   comprueba sesión, formato, tamaño (`SUBIDA_MAX_MB`) y duración.
3. El navegador sube el archivo **directamente a R2**: no pasa por nuestro servidor.
4. (Pendiente) Se guarda la fila en `medios` con estado `pendiente` para moderación.

## Configurar R2

1. En Cloudflare: R2 → crear bucket `nubalu-medios`.
2. Conecta un dominio propio al bucket (p. ej. `medios.nubalu.es`) para servir
   los archivos con caché; ponlo en `NUBALU_MEDIOS_URL`.
3. R2 → Manage API tokens → token con permiso *Object Read & Write* sobre ese
   bucket. Copia Account ID, Access Key ID y Secret en `R2_*`.
4. En la configuración CORS del bucket, permite `PUT` desde `https://nubalu.es`
   (y `http://localhost:5173` para desarrollo) con la cabecera `content-type`.

## Pendiente

- Recomprimir vídeos cortos a 720p en el servidor (un proceso con ffmpeg que
  vigile las subidas nuevas). Hasta entonces se guarda el vídeo tal cual, con el
  límite de duración y tamaño.
- Miniaturas de vídeo y tamaños de foto para listados.
