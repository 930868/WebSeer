-- Cabecera proporcionada por el enunciado

BEGIN;

--CREATE DATABASE sisinf_grupo_14;
CREATE SCHEMA IF NOT EXISTS sisinf_p3;
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA sisinf_p3;
SET search_path TO sisinf_p3, public;

-- (Opcional) Para poder relanzar el script desde cero, descomentar:
--DROP TABLE IF EXISTS sisinf_p3.metrica, sisinf_p3.reporte, sisinf_p3.tipo_reporte,
--    sisinf_p3.solicitud_asociacion, sisinf_p3.empresa, sisinf_p3.servicio,
--    sisinf_p3.visita_diaria, sisinf_p3.usuario_comun, sisinf_p3.administrador,
--    sisinf_p3.usuario CASCADE;

-- Test Table
--DROP TABLE IF EXISTS sisinf_p3.test;
--CREATE TABLE sisinf_p3.test (
--  id SERIAL PRIMARY KEY, --Generates an incremental key
--  name VARCHAR(100) NOT NULL,
--  email VARCHAR(150) UNIQUE NOT NULL
--);


CREATE TABLE sisinf_p3.usuario (
    id_usuario INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    contrasena TEXT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    fecha_registro DATE NOT NULL DEFAULT CURRENT_DATE,
    activo BOOLEAN,
    rol VARCHAR(64)
);
COMMENT ON COLUMN sisinf_p3.usuario.contrasena IS 'Hash';


CREATE TABLE sisinf_p3.administrador (
    id_admin INTEGER PRIMARY KEY REFERENCES sisinf_p3.usuario(id_usuario)
);

CREATE TABLE sisinf_p3.usuario_comun (
    id_usuario INTEGER PRIMARY KEY REFERENCES sisinf_p3.usuario(id_usuario)
);

CREATE TABLE sisinf_p3.visita_diaria (
    fecha DATE PRIMARY KEY,
    num_visitas INTEGER NOT NULL DEFAULT 0 CHECK (num_visitas >= 0)
);

CREATE TABLE sisinf_p3.servicio (
    id_servicio INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dominio_url VARCHAR(256) NOT NULL UNIQUE,
    nombre_servicio VARCHAR(128) NOT NULL,
    estado_descripcion VARCHAR(2048),
    fecha_alta DATE NOT NULL
);

-- Empresa: cada una tiene un representante (usuario común) y su correo de contacto,
-- al que se envían los informes y las denegaciones.
CREATE TABLE sisinf_p3.empresa (
    id_empresa INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    telefono VARCHAR(9),
    email_contacto VARCHAR(254) NOT NULL,
    id_representante INTEGER REFERENCES sisinf_p3.usuario_comun(id_usuario),
    persona_contacto VARCHAR(100)    -- perfil de la empresa
);

CREATE TABLE sisinf_p3.solicitud_asociacion (
    id_solicitud INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_empresa INTEGER REFERENCES sisinf_p3.empresa(id_empresa),
    id_servicio INTEGER REFERENCES sisinf_p3.servicio(id_servicio),
    id_admin INTEGER REFERENCES sisinf_p3.administrador(id_admin),
    estado VARCHAR(256),
    fecha_solicitud DATE,
    fecha_revision DATE,
    notificaciones BOOLEAN NOT NULL DEFAULT TRUE,  -- avisos de ese servicio activados o no
    CHECK (fecha_revision IS NULL OR fecha_revision >= fecha_solicitud)
);

CREATE TABLE sisinf_p3.tipo_reporte (
    id_tipo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(128) NOT NULL,
    descripcion VARCHAR(512),
    gravedad VARCHAR(32) NOT NULL
);

INSERT INTO sisinf_p3.tipo_reporte (nombre, descripcion, gravedad) VALUES
    ('No operativo', 'No se puede acceder al servicio', 'alta'),
    ('Mal rendimiento', 'El servicio funciona lentamente', 'media'),
    ('Otro problema', 'Problema no incluido en las otras categorias', 'baja');

CREATE TABLE sisinf_p3.reporte (
    id_reporte INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_usuario INTEGER NOT NULL REFERENCES sisinf_p3.usuario(id_usuario),
    id_servicio INTEGER NOT NULL REFERENCES sisinf_p3.servicio(id_servicio),
    id_tipo INTEGER NOT NULL REFERENCES sisinf_p3.tipo_reporte(id_tipo),
    fecha_hora TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sisinf_p3.metrica (
    id_metrica INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_servicio INTEGER NOT NULL REFERENCES sisinf_p3.servicio(id_servicio),
    fecha_calculo DATE NOT NULL DEFAULT CURRENT_DATE,
    estrellas INTEGER NOT NULL CHECK (estrellas BETWEEN 0 AND 5)
);

-- Avisos a la empresa de un servicio cuando recibe muchos reportes en poco tiempo
-- (los registra el backend al crear un reporte; ver Aviso_DAO.registrarSiProcede)
CREATE TABLE sisinf_p3.aviso (
    id_aviso INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_servicio INTEGER NOT NULL REFERENCES sisinf_p3.servicio(id_servicio) ON DELETE CASCADE,
    id_reporte INTEGER REFERENCES sisinf_p3.reporte(id_reporte) ON DELETE SET NULL,  -- reporte que lo provocó
    fecha_hora TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    email VARCHAR(254) NOT NULL,          -- correo de contacto de la empresa
    num_reportes INTEGER NOT NULL CHECK (num_reportes > 0)
);


-- Informes de actividad enviados por el administrador a una empresa (máximo uno al día).
-- "desde" es el inicio del periodo que resume: el informe anterior o el alta de la cuenta.
CREATE TABLE sisinf_p3.informe (
    id_informe INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_empresa INTEGER NOT NULL REFERENCES sisinf_p3.empresa(id_empresa) ON DELETE CASCADE,
    fecha_hora TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    email VARCHAR(254) NOT NULL,          -- correo al que se envió
    desde TIMESTAMPTZ
);


CREATE INDEX idx_solicitud_admin ON sisinf_p3.solicitud_asociacion(id_admin);
CREATE INDEX idx_solicitud_empresa ON sisinf_p3.solicitud_asociacion(id_empresa);
CREATE INDEX idx_reporte_usuario ON sisinf_p3.reporte(id_usuario);
CREATE INDEX idx_reporte_servicio_fecha ON sisinf_p3.reporte(id_servicio, fecha_hora);
CREATE INDEX idx_reporte_tipo ON sisinf_p3.reporte(id_tipo);
CREATE INDEX idx_metrica_servicio_fecha ON sisinf_p3.metrica(id_servicio, fecha_calculo);
CREATE INDEX idx_aviso_servicio_fecha ON sisinf_p3.aviso(id_servicio, fecha_hora);
CREATE INDEX idx_informe_empresa_fecha ON sisinf_p3.informe(id_empresa, fecha_hora);

COMMIT;
