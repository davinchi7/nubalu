#!/bin/sh
# Copia de seguridad de la base de datos en infra/copias/ (guarda las 14 últimas).
# Programarla a diario con cron, por ejemplo:
#   15 4 * * * sh /ruta/a/nubalu/infra/scripts/copia-seguridad.sh
set -eu
INFRA="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$INFRA/copias"
cd "$INFRA/supabase"

destino="$INFRA/copias/nubalu-$(date +%Y%m%d-%H%M).sql.gz"
docker compose exec -T db pg_dump -U postgres -d postgres --no-owner | gzip > "$destino"
echo "Copia guardada en $destino"

ls -1t "$INFRA"/copias/nubalu-*.sql.gz | tail -n +15 | xargs -r rm --
