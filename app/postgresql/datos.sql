-- =====================================================================
-- WebSeer - Datos de ejemplo
-- Se ejecuta DESPUÉS de tablas.sql (lo lanza start.sh automáticamente).
-- Las fechas son relativas al día en que se despliega, para que la
-- aplicación muestre siempre actividad "de hoy" y de los últimos días.
--
-- Cuentas de prueba (usuario o email / contraseña):
--   Administrador ......... admin    / admin@webseer.es   / admin1234
--   Usuario común ......... laura_g  / laura@ejemplo.es   / usuario1234
--   Usuario común ......... carlos_m / carlos@ejemplo.es  / usuario1234
--   Usuario común ......... ana_r    / ana@ejemplo.es     / usuario1234
--   Usuario común ......... david_p  / david@ejemplo.es   / usuario1234
--   Representante empresa . marta_s  / marta@technova.es  / empresa1234  (TechNova S.L.)
--   Representante empresa . jorge_t  / jorge@streamplus.es/ empresa1234  (StreamPlus S.A.)
-- =====================================================================

BEGIN;
SET search_path TO sisinf_p3, public;

-- ---------------------------------------------------------------------
-- Usuarios
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.usuario (email, contrasena, nombre, fecha_registro, activo, rol) VALUES
    ('admin@webseer.es',    'admin1234',   'admin',    CURRENT_DATE - 90, TRUE, 'admin'),
    ('laura@ejemplo.es',    'usuario1234', 'laura_g',  CURRENT_DATE - 60, TRUE, 'comun'),
    ('carlos@ejemplo.es',   'usuario1234', 'carlos_m', CURRENT_DATE - 55, TRUE, 'comun'),
    ('ana@ejemplo.es',      'usuario1234', 'ana_r',    CURRENT_DATE - 40, TRUE, 'comun'),
    ('david@ejemplo.es',    'usuario1234', 'david_p',  CURRENT_DATE - 20, TRUE, 'comun'),
    ('marta@technova.es',   'empresa1234', 'marta_s',  CURRENT_DATE - 50, TRUE, 'comun'),
    ('jorge@streamplus.es', 'empresa1234', 'jorge_t',  CURRENT_DATE - 30, TRUE, 'comun');

INSERT INTO sisinf_p3.administrador (id_admin, num_empresas_as)
SELECT id_usuario, 2 FROM sisinf_p3.usuario WHERE email = 'admin@webseer.es';

INSERT INTO sisinf_p3.usuario_comun (id_usuario, telefono)
SELECT u.id_usuario, t.telefono
FROM sisinf_p3.usuario u
JOIN (VALUES
    ('laura@ejemplo.es',    '612345678'),
    ('carlos@ejemplo.es',   '623456789'),
    ('ana@ejemplo.es',      NULL),
    ('david@ejemplo.es',    '645678901'),
    ('marta@technova.es',   '656789012'),
    ('jorge@streamplus.es', '667890123')
) AS t(email, telefono) ON t.email = u.email;

-- ---------------------------------------------------------------------
-- Servicios monitorizados
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.servicio (dominio_url, nombre_servicio, estado_descripcion, num_reportes, fecha_alta) VALUES
    ('whatsapp.com',     'WhatsApp',          'Mensajería instantánea',             0, CURRENT_DATE - 85),
    ('instagram.com',    'Instagram',         'Red social de fotos y vídeos',       0, CURRENT_DATE - 85),
    ('youtube.com',      'YouTube',           'Plataforma de vídeo',                0, CURRENT_DATE - 80),
    ('netflix.com',      'Netflix',           'Streaming de series y películas',    0, CURRENT_DATE - 70),
    ('amazon.es',        'Amazon España',     'Comercio electrónico',               0, CURRENT_DATE - 65),
    ('moodle.unizar.es', 'Moodle Unizar',     'Campus virtual de la universidad',   0, CURRENT_DATE - 60),
    ('steampowered.com', 'Steam',             'Tienda y plataforma de videojuegos', 0, CURRENT_DATE - 45),
    ('technova.es',      'TechNova Cloud',    'Servicio en la nube de TechNova',    0, CURRENT_DATE - 40),
    ('tiendaverde.es',   'Tienda Verde',      'Tienda online de TechNova',          0, CURRENT_DATE - 3),
    ('streamplus.es',    'StreamPlus',        'Plataforma de streaming',            0, CURRENT_DATE - 25),
    ('beta.streamplus.es','StreamPlus Beta',  'Versión de pruebas de StreamPlus',   0, CURRENT_DATE - 10);

-- ---------------------------------------------------------------------
-- Empresas (1 representante = 1 empresa)
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.empresa (nombre, telefono, email_contacto, id_representante, persona_contacto, email_avisos)
SELECT 'TechNova S.L.', '976123456', 'contacto@technova.es', id_usuario, 'Marta Sánchez', 'avisos@technova.es'
FROM sisinf_p3.usuario WHERE email = 'marta@technova.es';

INSERT INTO sisinf_p3.empresa (nombre, telefono, email_contacto, id_representante, persona_contacto, email_avisos)
SELECT 'StreamPlus S.A.', '911234567', 'info@streamplus.es', id_usuario, 'Jorge Torres', 'soporte@streamplus.es'
FROM sisinf_p3.usuario WHERE email = 'jorge@streamplus.es';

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
    ('contacto@technova.es', 'technova.es',        'aprobada',  38, 36, TRUE),
    ('info@streamplus.es',   'streamplus.es',      'aprobada',  24, 22, FALSE),
    ('info@streamplus.es',   'beta.streamplus.es', 'rechazada',  9,  8, TRUE),
    ('contacto@technova.es', 'tiendaverde.es',     'pendiente',  2,  0, TRUE)
) AS x(email_empresa, dominio, estado, dias_sol, dias_rev, notificaciones)
JOIN sisinf_p3.empresa  e ON e.email_contacto = x.email_empresa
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
JOIN comunes c ON c.rn = (g % 6) + 1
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
JOIN comunes c ON c.rn = (g % 6) + 1;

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
JOIN comunes c ON c.rn = (g % 6) + 1;

INSERT INTO sisinf_p3.aviso (id_servicio, id_reporte, fecha_hora, email, num_reportes)
SELECT r.id_servicio, r.id_reporte, r.fecha_hora, 'avisos@technova.es', 10
FROM sisinf_p3.reporte r
JOIN sisinf_p3.servicio s ON s.id_servicio = r.id_servicio AND s.dominio_url = 'technova.es'
ORDER BY r.id_reporte DESC   -- el último reporte insertado: el décimo de la racha
LIMIT 1;

-- ---------------------------------------------------------------------
-- Métricas (valoración en estrellas de cada servicio)
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.metrica (id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes)
SELECT s.id_servicio, CURRENT_DATE, m.estrellas, m.descripcion,
       (SELECT count(*) FROM sisinf_p3.reporte r WHERE r.id_servicio = s.id_servicio)
FROM (VALUES
    ('whatsapp.com',       1, 'Caída generalizada hoy'),
    ('instagram.com',      3, 'Lentitud intermitente'),
    ('youtube.com',        4, 'Funcionamiento normal'),
    ('netflix.com',        4, 'Funcionamiento normal'),
    ('amazon.es',          5, 'Sin incidencias relevantes'),
    ('moodle.unizar.es',   3, 'Problemas puntuales en horas punta'),
    ('steampowered.com',   4, 'Funcionamiento normal'),
    ('technova.es',        4, 'Funcionamiento normal'),
    ('tiendaverde.es',     5, 'Sin reportes'),
    ('streamplus.es',      5, 'Sin incidencias relevantes'),
    ('beta.streamplus.es', 5, 'Sin reportes')
) AS m(dominio, estrellas, descripcion)
JOIN sisinf_p3.servicio s ON s.dominio_url = m.dominio;

-- ---------------------------------------------------------------------
-- Visitas diarias (últimos 60 días, con tendencia al alza)
-- ---------------------------------------------------------------------
INSERT INTO sisinf_p3.visita_diaria (fecha, num_visitas)
SELECT CURRENT_DATE - d, 60 + (60 - d) * 2 + ((d * 37) % 40)
FROM generate_series(0, 59) AS d;

COMMIT;
