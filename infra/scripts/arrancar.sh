#!/bin/sh
# Construye la app y levanta todo (Supabase + app + Caddy).
# Úsalo también tras un `git pull` para desplegar cambios.
set -eu
cd "$(dirname "$0")/../supabase"

# Mantener la capa de Nubalu al día con el repositorio.
cp ../docker-compose.nubalu.yml docker-compose.nubalu.yml
cp ../Caddyfile Caddyfile.nubalu

docker compose build app
docker compose up -d --wait
docker compose ps
