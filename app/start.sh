#!/usr/bin/env bash
set -euo pipefail

docker compose down -v
docker compose up -d --build --wait
psql "postgresql://postgres:postgres@localhost:5432/postgres" \
     -v ON_ERROR_STOP=1 -f postgresql/tablas.sql