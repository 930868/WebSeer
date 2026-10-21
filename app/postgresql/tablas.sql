-- Cabecera proporcionada por el enunciado
CREATE DATABASE sisinf_grupo_x;
CREATE SCHEMA IF NOT EXISTS sisinf_p3;
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA sisinf_p3;
SET search_path TO sisinf_p3, public;

-- Test Table
DROP TABLE IF EXISTS sisinf_p3.test;
CREATE TABLE sisinf_p3.test (
	id SERIAL PRIMARY KEY, --Generates an incremental key
	name VARCHAR(100) NOT NULL,
	email VARCHAR(150) UNIQUE NOT NULL
);

INSERT INTO sisinf_p3.test (name,email) VALUES ('test','test@gmail.com');
-- DataBase Tables

