#!/usr/bin/env bash
cd "$(dirname "$0")/.."

docker compose exec postgre psql -U postgres -d postgres