docker-compose down -v
docker-compose up -d --build
sleep 3
psql postgresql://postgres:postgres@localhost:5432/postgres -f postgresql/tablas.sql
