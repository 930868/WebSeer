-- Cabecera proporcionada por el enunciado

BEGIN; 

--CREATE DATABASE sisinf_grupo_14;
CREATE SCHEMA IF NOT EXISTS sisinf_p3;
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA sisinf_p3;
SET search_path TO sisinf_p3, public;

-- Test Table
--DROP TABLE IF EXISTS sisinf_p3.test;
--CREATE TABLE sisinf_p3.test (
--	id SERIAL PRIMARY KEY, --Generates an incremental key
--	name VARCHAR(100) NOT NULL,
--	email VARCHAR(150) UNIQUE NOT NULL
--);


CREATE TABLE administrador (
    id_admin INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    contrasena TEXT NOT NULL,
    num_empresas_as INTEGER NOT NULL DEFAULT 0 CHECK (num_empresas_as >= 0),
    nombre VARCHAR(150) NOT NULL,
    fecha_alta DATE NOT NULL DEFAULT CURRENT_DATE
);
COMMENT ON COLUMN administrador.contrasena IS 'Hash';

CREATE TABLE usuario (
    id_usuario INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    contrasena TEXT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    fecha_registro DATE NOT NULL DEFAULT CURRENT_DATE
);
COMMENT ON COLUMN usuario.contrasena IS 'Hash';

CREATE TABLE visita_diaria (
    fecha DATE PRIMARY KEY,
    num_visitas INTEGER NOT NULL DEFAULT 0 CHECK (num_visitas >= 0)
);

CREATE TABLE empresa (
    id_empresa INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    telefono VARCHAR(30),
    estado_solicitud VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    fecha_solicitud DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_resolucion DATE,
    id_admin_revisor INTEGER REFERENCES administrador(id_admin),
    CHECK (fecha_resolucion IS NULL OR fecha_resolucion >= fecha_solicitud)
);
--esto es el representante de una empresa
CREATE TABLE representante (
    id_rep INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    representante VARCHAR(150) NOT NULL,
    correo VARCHAR(254) NOT NULL,
    telefono VARCHAR(30),
    id_empresa INTEGER NOT NULL UNIQUE REFERENCES empresa(id_empresa)
);

CREATE TABLE servicio (
    id_servicio INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dominio_url VARCHAR(2048) NOT NULL UNIQUE,
    nombre_servicio VARCHAR(150) NOT NULL,
    fecha_alta DATE NOT NULL DEFAULT CURRENT_DATE,
    id_empresa INTEGER REFERENCES empresa(id_empresa)
);

CREATE TABLE tipo_reporte (
    id_tipo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    gravedad VARCHAR(30) NOT NULL
);


INSERT INTO tipo_reporte (nombre, descripcion, gravedad) VALUES
    ('No operativo', 'No se puede acceder al servicio', 'alta'),
    ('Mal rendimiento', 'El servicio funciona lentamente', 'media'),
    ('Otro problema', 'Problema no incluido en las otras categorias', 'baja');
	
CREATE TABLE reporte (
    id_reporte INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES usuario(id_usuario),
    id_servicio INTEGER NOT NULL REFERENCES servicio(id_servicio),
    id_tipo INTEGER NOT NULL REFERENCES tipo_reporte(id_tipo),
    fecha DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE metrica (
    id_metrica INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_servicio INTEGER NOT NULL REFERENCES servicio(id_servicio),
    fecha_calculo DATE NOT NULL DEFAULT CURRENT_DATE,
    estrellas INTEGER NOT NULL CHECK (estrellas BETWEEN 0 AND 5),
    descripcion_estado TEXT,
    num_reportes INTEGER NOT NULL CHECK (num_reportes >= 0)
);


CREATE INDEX idx_empresa_revisor ON empresa(id_admin_revisor);
CREATE INDEX idx_servicio_empresa ON servicio(id_empresa);
CREATE INDEX idx_reporte_usuario ON reporte(user_id);
CREATE INDEX idx_reporte_servicio_fecha ON reporte(id_servicio, fecha);
CREATE INDEX idx_reporte_tipo ON reporte(id_tipo);
CREATE INDEX idx_metrica_servicio_fecha ON metrica(id_servicio, fecha_calculo);

COMMIT;


