# Notas para quien programe en Nubalu

- Todo en español: interfaz, código (nombres de variables y funciones), comentarios, commits y documentación.
- App en **SvelteKit 3** (Svelte 5 con runas):
  - Importa con `#lib/...` y la extensión del archivo (`#lib/tipos.ts`, `#lib/componentes/Logo.svelte`).
  - Variables de entorno declaradas en `app/src/env.ts` y leídas desde `$app/env/public` o `$app/env/private`.
  - `Handle` viene de `@sveltejs/kit/hooks`; `browser`/`dev`/`version` de `$app/env`.
  - El service worker vive en `app/src/service-worker/` con su propio `tsconfig.json`.
- Comprobar antes de subir: `cd app && npm run check && npm run build`.
- Base de datos: cada cambio es una migración nueva en `supabase/migrations/` (nunca editar una ya aplicada). Toda tabla nueva lleva RLS.
- Estilo visual: tokens de `app/src/app.css`, sacados de `marca/nubalu-libro-de-estilo.html`. Música = luz (amarillo), teatro = chispa (coral), danza = brisa (turquesa).
- Menores: no tienen cuenta; su ficha la gestiona un adulto y nunca aparece en el buscador.
