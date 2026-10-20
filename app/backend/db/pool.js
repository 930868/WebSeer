const pgp = require('pg-promise')(/* options */);
const db = pgp('${process.env.DB_HOST}://${process.env.DB_USER}:${process.env.DB_PASSWORD}@localhost:${process.env.DB_HOST}/${process.env.DB_NAME}');


