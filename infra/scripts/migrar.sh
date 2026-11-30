#!/bin/sh
# Aplica en el servidor las migraciones de supabase/migrations que falten.
# Registra cada una en supabase_migrations.schema_migrations, la misma tabla
# que usa la CLI de Supabase, así que ambas formas son compatibles.
set -eu
RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$RAIZ/infra/supabase"

psql_db() { docker compose exec -T db psql -U postgres -d postgres -v ON_ERROR_STOP=1 -q "$@"; }

psql_db <<'SQL'
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (
	version text primary key,
	statements text[],
	name text
);
SQL

for archivo in "$RAIZ"/supabase/migrations/*.sql; do
	base="$(basename "$archivo" .sql)"
	version="${base%%_*}"
	nombre="${base#*_}"
	ya=$(psql_db -tA -c "select 1 from supabase_migrations.schema_migrations where version = '$version'")
	if [ "$ya" = "1" ]; then
		echo "✓ $base (ya aplicada)"
		continue
	fi
	echo "→ $base"
	{
		echo "begin;"
		cat "$archivo"
		echo
		echo "insert into supabase_migrations.schema_migrations (version, name) values ('$version', '$nombre');"
		echo "commit;"
	} | psql_db
done
echo "Migraciones al día."
