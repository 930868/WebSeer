#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

docker compose down -v
docker compose up -d --build --wait

docker compose exec -T postgre psql -U postgres -d postgres -v ON_ERROR_STOP=1 < postgresql/tablas.sql
docker compose exec -T postgre psql -U postgres -d postgres -v ON_ERROR_STOP=1 < postgresql/datos.sql