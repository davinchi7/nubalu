# Arquitectura

```
Navegador / PWA ──► Cloudflare (caché, DDoS) ──► Caddy (HTTPS) ─┬─► app (SvelteKit, Node) ──► Supabase
                                                                └─► api.nubalu.es ─► Supabase (Auth, REST, Realtime, Studio)
Fotos y vídeos cortos ──(URL firmada)──► Cloudflare R2 ──► medios.nubalu.es
```

## Piezas

- **app/**: SvelteKit 3 con `adapter-node`. Las páginas se renderizan en el
  servidor (rápidas y bien indexadas, importante para la visibilidad) y luego
  son interactivas en el navegador.
  - `src/env.ts`: todas las variables de entorno, con valores por defecto.
  - `src/hooks.server.ts`: crea el cliente de Supabase por petición (cookies) y
    verifica el usuario.
  - `src/lib/server/datos.ts`: lecturas de la base de datos. Sin Supabase
    configurado, devuelve los datos de `demo.ts` (modo demostración).
  - `src/lib/medios/`: compresión de fotos y comprobación de vídeos en el navegador.
  - `src/service-worker/`: caché de la app y página sin conexión. Aquí irán las
    notificaciones push.
- **supabase/**: migraciones SQL. La seguridad está en la base de datos (RLS):
  aunque alguien use la API directamente, solo puede hacer lo que permiten las
  políticas.
- **infra/**: no reescribimos el Docker Compose de Supabase; usamos el oficial
  (versión fijada en `instalar.sh`) y le añadimos una capa
  (`docker-compose.nubalu.yml`) con la app y Caddy.

## Modelo de datos (migración inicial)

| Tabla | Para qué |
| --- | --- |
| `perfiles` | Una por cuenta. Las cuentas son de personas adultas. |
| `espacios` | Salas, patios, cafés. `ofrece_trueque` = ceden sitio a cambio de actuaciones. |
| `artistas` | Fichas de artista (rol, disciplinas, puntos). Una cuenta puede gestionar varias (p. ej. tutor de un menor). Los menores nunca salen en el buscador. |
| `artista_contactos` | Contacto privado de la ficha, solo visible para quien la gestiona. |
| `obras` | Piezas que se representan en varios eventos; sus fans reciben avisos. |
| `eventos` | Con programa de mano, aforo, estado (`comunitario` → `confirmado` → `oficial`) y fusión de duplicados (`fusionado_en`). |
| `evento_artistas`, `evento_obras` | Quién actúa (y con qué rol) y qué se representa. |
| `seguimientos` | Fans de artistas, obras y espacios. Privado; el número de fans es público. |
| `reservas` | Reserva con control de aforo y lista de espera; `codigo` va en el QR. |
| `medios` | Fotos, vídeos cortos (R2) y enlaces a vídeos largos, con moderación. |
| `solicitudes_contacto` | Mensajes de «Contáctame en Nubalu»: los lee quien gestiona la ficha, sin revelar su contacto. |
| `sugerencias` | Qué necesita o qué mejoraría la gente; se envían desde cualquier pantalla, con o sin cuenta, y se leen en el panel. |

Funciones: `reservar()` y `cancelar_reserva()` (atómicas, con lista de espera),
`plazas_libres()`, `num_fans_artista()`.

Reglas de negocio ya en la base de datos:

- Cualquiera con cuenta publica eventos; entran como `comunitario`. Solo
  moderación (rol de servicio) los confirma, los marca como oficiales o los
  fusiona. La organización puede cancelar su evento.
- Menores: no tienen cuenta; su ficha la lleva su madre, padre o tutor
  (`gestionado_por`) y queda fuera del buscador (`menores_fuera_del_buscador`).

## Próximos pasos sugeridos

1. ~~Publicar eventos desde la app~~ (hecho: `/publicar`, con programa de mano guiado, alta de espacios y aviso de duplicados).
2. ~~Fichas de artista editables y "Contáctame en Nubalu" con QR~~ (hecho: `/artista/nueva`, `/mis-fichas`, tarjeta QR, fans). Sugerencias siempre a mano en `/sugerencias`.
3. Seguir a artistas/obras y avisos (push web).
4. Mapa con MapLibre + OpenStreetMap.
5. Convocatorias abiertas (veladas), quedadas, votos del público y puntos.
6. Importar eventos de webs de centros y estándar abierto para otras agendas.
7. Servidor MCP.
