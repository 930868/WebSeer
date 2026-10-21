// Conexión a la base de datos a través de PG-Promise
// PG-Promise es la librería recomendada por Express para conexiones con bases de datos Postgre
const pgp = require('pg-promise')();

// Utilizamos el configuration object de PG-Promise para vincular nuestra base de datos con las variables de entorno de docker-compose
const db = pgp({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  max: 10,
});
 
module.exports = db;

