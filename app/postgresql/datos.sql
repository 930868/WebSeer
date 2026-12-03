-- =====================================================================
-- WebSeer - Datos de ejemplo
-- Se ejecuta DESPUÉS de tablas.sql (lo lanza start.sh automáticamente).
-- Las fechas son relativas al día en que se despliega, para que la
-- aplicación muestre siempre actividad "de hoy" y de los últimos días.
--
-- Cuentas de prueba (usuario o email / contraseña):
--   Administrador ... admin  / admin@webseer.es / admin1234   (se entra por /admin)
--   Javier .......... javier / javier@gmail.com / javier1234
--       Representante de StreamPlus S.A.: StreamPlus aprobado (avisos desactivados),
--       StreamPlus Beta rechazado y un informe recibido hace una semana.
--   Julián .......... julian / julian@gmail.com / julian1234
--       Representante de TechNova S.L.: TechNova Cloud aprobado con un aviso de hoy
--       y Tienda Verde pendiente de revisar.
--   Ismael .......... ismael / ismael@gmail.com / ismael1234
--       Usuario sin empresa: tiene reportes propios, puede reportar incidencias
--       y dar de alta su propia empresa.
--   Ejemplos ........ ejemplo1, ejemplo2, ejemplo3 / ...@gmail.com / ejemplo1234
--
-- Las dos empresas tienen como correo de contacto 928365@unizar.es: es el único
-- al que la aplicación envía correos (informes y denegaciones).
-- =====================================================================

BEGIN;
SET search_path TO sisinf_p3, public;

-- ---------------------------------------------------------------------
-- Usuarios
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.usuario (email, contrasena, nombre, fecha_registro, activo, rol) VALUES
    ('admin@webseer.es',   'admin1234',   'admin',    CURRENT_DATE - 90, TRUE, 'admin'),
    ('javier@gmail.com',   'javier1234',  'javier',   CURRENT_DATE - 60, TRUE, 'comun'),
    ('julian@gmail.com',   'julian1234',  'julian',   CURRENT_DATE - 50, TRUE, 'comun'),
    ('ismael@gmail.com',   'ismael1234',  'ismael',   CURRENT_DATE - 45, TRUE, 'comun'),
    ('ejemplo1@gmail.com', 'ejemplo1234', 'ejemplo1', CURRENT_DATE - 40, TRUE, 'comun'),
    ('ejemplo2@gmail.com', 'ejemplo1234', 'ejemplo2', CURRENT_DATE - 30, TRUE, 'comun'),
    ('ejemplo3@gmail.com', 'ejemplo1234', 'ejemplo3', CURRENT_DATE - 20, TRUE, 'comun');

INSERT INTO sisinf_p3.administrador (id_admin)
SELECT id_usuario FROM sisinf_p3.usuario WHERE rol = 'admin';

INSERT INTO sisinf_p3.usuario_comun (id_usuario)
SELECT id_usuario FROM sisinf_p3.usuario WHERE rol = 'comun';

-- ---------------------------------------------------------------------
-- Servicios monitorizados
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.servicio (dominio_url, nombre_servicio, estado_descripcion, fecha_alta) VALUES
    ('whatsapp.com',     'WhatsApp',          'Mensajería instantánea',             CURRENT_DATE - 85),
    ('instagram.com',    'Instagram',         'Red social de fotos y vídeos',       CURRENT_DATE - 85),
    ('youtube.com',      'YouTube',           'Plataforma de vídeo',                CURRENT_DATE - 80),
    ('netflix.com',      'Netflix',           'Streaming de series y películas',    CURRENT_DATE - 70),
    ('amazon.es',        'Amazon España',     'Comercio electrónico',               CURRENT_DATE - 65),
    ('moodle.unizar.es', 'Moodle Unizar',     'Campus virtual de la universidad',   CURRENT_DATE - 60),
    ('steampowered.com', 'Steam',             'Tienda y plataforma de videojuegos', CURRENT_DATE - 45),
    ('technova.es',      'TechNova Cloud',    'Servicio en la nube de TechNova',    CURRENT_DATE - 40),
    ('tiendaverde.es',   'Tienda Verde',      'Tienda online de TechNova',          CURRENT_DATE - 3),
    ('streamplus.es',    'StreamPlus',        'Plataforma de streaming',            CURRENT_DATE - 25),
    ('beta.streamplus.es','StreamPlus Beta',  'Versión de pruebas de StreamPlus',   CURRENT_DATE - 10);

-- ---------------------------------------------------------------------
-- Empresas (1 representante = 1 empresa; las dos con el correo real del grupo)
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.empresa (nombre, telefono, email_contacto, id_representante, persona_contacto)
SELECT 'TechNova S.L.', '976123456', '928365@unizar.es', id_usuario, 'Julián'
FROM sisinf_p3.usuario WHERE nombre = 'julian';

INSERT INTO sisinf_p3.empresa (nombre, telefono, email_contacto, id_representante, persona_contacto)
SELECT 'StreamPlus S.A.', '911234567', '928365@unizar.es', id_usuario, 'Javier'
FROM sisinf_p3.usuario WHERE nombre = 'javier';

-- ---------------------------------------------------------------------
-- Solicitudes de asociación (una de cada estado)
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.solicitud_asociacion (id_empresa, id_servicio, id_admin, estado, fecha_solicitud, fecha_revision, notificaciones)
SELECT e.id_empresa, s.id_servicio,
       CASE WHEN x.estado = 'pendiente' THEN NULL ELSE a.id_admin END,
       x.estado, CURRENT_DATE - x.dias_sol,
       CASE WHEN x.estado = 'pendiente' THEN NULL ELSE CURRENT_DATE - x.dias_rev END,
       x.notificaciones
FROM (VALUES
    ('TechNova S.L.',   'technova.es',        'aprobada',  38, 36, TRUE),
    ('StreamPlus S.A.', 'streamplus.es',      'aprobada',  24, 22, FALSE),
    ('StreamPlus S.A.', 'beta.streamplus.es', 'rechazada',  9,  8, TRUE),
    ('TechNova S.L.',   'tiendaverde.es',     'pendiente',  2,  0, TRUE)
) AS x(empresa, dominio, estado, dias_sol, dias_rev, notificaciones)
JOIN sisinf_p3.empresa  e ON e.nombre         = x.empresa
JOIN sisinf_p3.servicio s ON s.dominio_url    = x.dominio
CROSS JOIN (SELECT id_admin FROM sisinf_p3.administrador LIMIT 1) a;

-- ---------------------------------------------------------------------
-- Reportes históricos (últimos 45 días, repartidos entre usuarios y tipos)
-- ---------------------------------------------------------------------
WITH comunes AS (
    SELECT id_usuario, row_number() OVER (ORDER BY id_usuario) AS rn
    FROM sisinf_p3.usuario_comun
),
volumen(dominio, n) AS (VALUES
    ('whatsapp.com', 40), ('instagram.com', 32), ('youtube.com', 25),
    ('netflix.com', 18),  ('amazon.es', 14),     ('moodle.unizar.es', 28),
    ('steampowered.com', 12), ('technova.es', 10), ('streamplus.es', 8)
)
INSERT INTO sisinf_p3.reporte (id_usuario, id_servicio, id_tipo, fecha_hora)
SELECT c.id_usuario, s.id_servicio, t.id_tipo,
       now() - make_interval(days => ((g * 37) % 45) + 1, mins => (g * 53) % 1440)
FROM volumen v
JOIN sisinf_p3.servicio s ON s.dominio_url = v.dominio
CROSS JOIN LATERAL generate_series(1, v.n) AS g
JOIN comunes c ON c.rn = (g % (SELECT count(*) FROM comunes)) + 1
JOIN sisinf_p3.tipo_reporte t ON t.nombre = CASE
        WHEN g % 5 = 0 THEN 'No operativo'
        WHEN g % 3 = 0 THEN 'Otro problema'
        ELSE 'Mal rendimiento' END;

-- ---------------------------------------------------------------------
-- Reportes de HOY (para que la portada muestre incidencias activas)
--   WhatsApp -> caída (no operativo) · Instagram -> lento · Moodle -> otro
-- ---------------------------------------------------------------------
WITH comunes AS (
    SELECT id_usuario, row_number() OVER (ORDER BY id_usuario) AS rn
    FROM sisinf_p3.usuario_comun
),
hoy(dominio, n, tipo) AS (VALUES
    ('whatsapp.com',     14, 'No operativo'),
    ('instagram.com',     6, 'Mal rendimiento'),
    ('moodle.unizar.es',  3, 'Otro problema'),
    ('technova.es',       2, 'Mal rendimiento')
)
-- Repartidos entre las 00:00 de hoy y ahora, con más reportes en las últimas horas
INSERT INTO sisinf_p3.reporte (id_usuario, id_servicio, id_tipo, fecha_hora)
SELECT c.id_usuario, s.id_servicio, t.id_tipo,
       date_trunc('day', now()) + (now() - date_trunc('day', now())) * sqrt(g::numeric / (h.n + 1))
FROM hoy h
JOIN sisinf_p3.servicio s     ON s.dominio_url = h.dominio
JOIN sisinf_p3.tipo_reporte t ON t.nombre      = h.tipo
CROSS JOIN LATERAL generate_series(1, h.n) AS g
JOIN comunes c ON c.rn = (g % (SELECT count(*) FROM comunes)) + 1;

-- ---------------------------------------------------------------------
-- Racha de 10 reportes en 40 minutos sobre TechNova Cloud (hace unas 2 horas)
-- y el aviso que generó al llegar al décimo (umbral: 10 reportes en 1 hora).
-- Los reportes nuevos que lleguen por la web generan sus avisos automáticamente.
-- ---------------------------------------------------------------------
WITH comunes AS (
    SELECT id_usuario, row_number() OVER (ORDER BY id_usuario) AS rn
    FROM sisinf_p3.usuario_comun
),
base AS (
    SELECT GREATEST(date_trunc('day', now()), now() - interval '150 minutes') AS inicio
)
INSERT INTO sisinf_p3.reporte (id_usuario, id_servicio, id_tipo, fecha_hora)
SELECT c.id_usuario, s.id_servicio, t.id_tipo, b.inicio + make_interval(mins => g * 4)
FROM generate_series(1, 10) AS g
CROSS JOIN base b
JOIN sisinf_p3.servicio s     ON s.dominio_url = 'technova.es'
JOIN sisinf_p3.tipo_reporte t ON t.nombre = CASE WHEN g % 3 = 0 THEN 'Mal rendimiento' ELSE 'No operativo' END
JOIN comunes c ON c.rn = (g % (SELECT count(*) FROM comunes)) + 1;

INSERT INTO sisinf_p3.aviso (id_servicio, id_reporte, fecha_hora, email, num_reportes)
SELECT r.id_servicio, r.id_reporte, r.fecha_hora, '928365@unizar.es', 10
FROM sisinf_p3.reporte r
JOIN sisinf_p3.servicio s ON s.id_servicio = r.id_servicio AND s.dominio_url = 'technova.es'
ORDER BY r.id_reporte DESC   -- el último reporte insertado: el décimo de la racha
LIMIT 1;

-- ---------------------------------------------------------------------
-- Métricas (valoración en estrellas de cada servicio)
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.metrica (id_servicio, fecha_calculo, estrellas)
SELECT s.id_servicio, CURRENT_DATE, m.estrellas
FROM (VALUES
    ('whatsapp.com',       1),
    ('instagram.com',      3),
    ('youtube.com',        4),
    ('netflix.com',        4),
    ('amazon.es',          5),
    ('moodle.unizar.es',   3),
    ('steampowered.com',   4),
    ('technova.es',        4),
    ('tiendaverde.es',     5),
    ('streamplus.es',      5),
    ('beta.streamplus.es', 5)
) AS m(dominio, estrellas)
JOIN sisinf_p3.servicio s ON s.dominio_url = m.dominio;

-- ---------------------------------------------------------------------
-- Informe de actividad enviado a StreamPlus hace una semana: el próximo
-- informe de StreamPlus resumirá solo los últimos 7 días. TechNova no tiene
-- ninguno, así que su primer informe irá desde el alta de su cuenta.
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.informe (id_empresa, fecha_hora, email, desde)
SELECT e.id_empresa, now() - interval '7 days', e.email_contacto, u.fecha_registro::timestamptz
FROM sisinf_p3.empresa e
JOIN sisinf_p3.usuario u ON u.id_usuario = e.id_representante
WHERE e.nombre = 'StreamPlus S.A.';

-- ---------------------------------------------------------------------
-- Visitas diarias (últimos 60 días, con tendencia al alza)
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.visita_diaria (fecha, num_visitas)
SELECT CURRENT_DATE - d, 60 + (60 - d) * 2 + ((d * 37) % 40)
FROM generate_series(0, 59) AS d;

COMMIT;