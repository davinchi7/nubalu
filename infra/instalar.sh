#!/bin/sh
# Instala Nubalu en un servidor Linux (Debian/Ubuntu o RHEL/Fedora).
#
#   sh infra/instalar.sh nubalu.es tu-correo@ejemplo.org
#
# 1. Descarga la configuración oficial de Supabase autoalojado (versión fijada)
#    en infra/supabase/ con su instalador, que pone Docker si falta y genera
#    contraseñas y claves.
# 2. Ajusta las URL al dominio: nubalu.es (app) y api.nubalu.es (Supabase).
# 3. Añade la capa de Nubalu (app + Caddy) a ese Docker Compose.
#
# Después: sh infra/scripts/arrancar.sh && sh infra/scripts/migrar.sh
set -eu

SUPABASE_REF="${SUPABASE_REF:-self-hosted/v0.8.5}"

DOMINIO="${1:-}"
EMAIL="${2:-}"
if [ -z "$DOMINIO" ] || [ -z "$EMAIL" ]; then
	echo "Uso: sh infra/instalar.sh <dominio> <correo-para-certificados>" >&2
	exit 1
fi
API="api.$DOMINIO"

cd "$(dirname "$0")"
INFRA="$(pwd)"

if [ -d supabase ]; then
	echo "infra/supabase ya existe: no lo toco. Para actualizar, ver README (Actualizar)." >&2
else
	echo "→ Descargando Supabase autoalojado ($SUPABASE_REF)…"
	curl -fsSL "https://raw.githubusercontent.com/supabase/supabase/$SUPABASE_REF/docker/setup.sh" -o /tmp/supabase-setup.sh
	sh /tmp/supabase-setup.sh -y --project-dir supabase --ref "$SUPABASE_REF"
	rm -f /tmp/supabase-setup.sh
fi

cd "$INFRA/supabase"

poner() { # poner CLAVE valor  → crea o sustituye CLAVE=valor en .env
	if grep -q "^$1=" .env; then
		sed -i "s|^$1=.*$|$1=$2|" .env
	else
		printf '%s=%s\n' "$1" "$2" >> .env
	fi
}

echo "→ Configurando dominios ($DOMINIO, $API)…"
poner SUPABASE_PUBLIC_URL "https://$API"
poner API_EXTERNAL_URL "https://$API/auth/v1"
poner SITE_URL "https://$DOMINIO"
poner ADDITIONAL_REDIRECT_URLS "https://$DOMINIO/auth/callback"
poner PROXY_DOMAIN "$API"

if ! grep -q "^# ── Nubalu" .env; then
	cat >> .env <<EOF

# ── Nubalu ───────────────────────────────────────────────
NUBALU_DOMINIO=$DOMINIO
NUBALU_ACME_EMAIL=$EMAIL
NUBALU_MEDIOS_URL=
NUBALU_VIDEO_MAX_SEGUNDOS=60
NUBALU_IMAGEN_MAX_LADO=1600
NUBALU_SUBIDA_MAX_MB=25
# Cloudflare R2 (fotos y vídeos cortos)
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=nubalu-medios
EOF
fi

echo "→ Añadiendo la capa de Nubalu (app + Caddy)…"
cp "$INFRA/docker-compose.nubalu.yml" docker-compose.nubalu.yml
cp "$INFRA/Caddyfile" Caddyfile.nubalu
sh run.sh config add nubalu >/dev/null 2>&1 || true
grep '^COMPOSE_FILE=' .env

cat <<EOF

Listo. Antes de arrancar:
  1. DNS: $DOMINIO, www.$DOMINIO y $API apuntando a este servidor.
  2. Correo: rellena SMTP_* en infra/supabase/.env (sin SMTP no llegan los enlaces para entrar).
  3. Opcional: R2_* para subir fotos y vídeos.
Después:
  sh infra/scripts/arrancar.sh
  sh infra/scripts/migrar.sh
EOF
