// Data Access Object para la tabla Aviso.
// Un aviso se registra cuando un servicio de empresa recibe muchos reportes en poco tiempo.
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const AvisoVO = require('../vo/Aviso_VO');

const COLUMNAS = 'id_aviso, id_servicio, id_reporte, fecha_hora, email, num_reportes';

// Reportes en la última hora a partir de los cuales se avisa a la empresa
const UMBRAL_AVISO = 10;

class AvisoDAO {

  // Devuelve la tabla entera (los más recientes primero)
  static async findAll() {
    const rows = await db.any(`SELECT ${COLUMNAS} FROM sisinf_p3.aviso ORDER BY fecha_hora DESC, id_aviso DESC`);
    return rows.map(row => AvisoVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_aviso"
  static async findById(id) {
    const row = await db.oneOrNone(`SELECT ${COLUMNAS} FROM sisinf_p3.aviso WHERE id_aviso = $1`, [id]);
    return AvisoVO.fromRow(row);
  }

  // Se llama al crear un reporte. Registra un aviso para la empresa del servicio si:
  //  · el servicio ha recibido UMBRAL_AVISO reportes o más en la última hora,
  //  · tiene una empresa asociada (solicitud aprobada) con las notificaciones activadas,
  //  · y no se le ha avisado ya en la última hora (para no repetir el aviso con cada reporte).
  // Devuelve el aviso creado, o null si no hacía falta avisar.
  static async registrarSiProcede(id_servicio, id_reporte) {
    const row = await db.oneOrNone(`
      WITH datos AS (
        SELECT
          (SELECT count(*) FROM sisinf_p3.reporte
             WHERE id_servicio = $1 AND fecha_hora > now() - interval '1 hour') AS recientes,
          (SELECT COALESCE(NULLIF(e.email_avisos, ''), e.email_contacto)
             FROM sisinf_p3.solicitud_asociacion s
             JOIN sisinf_p3.empresa e ON e.id_empresa = s.id_empresa
             WHERE s.id_servicio = $1 AND s.estado = 'aprobada' AND s.notificaciones
             LIMIT 1) AS email,
          EXISTS (SELECT 1 FROM sisinf_p3.aviso
             WHERE id_servicio = $1 AND fecha_hora > now() - interval '1 hour') AS ya_avisado
      )
      INSERT INTO sisinf_p3.aviso (id_servicio, id_reporte, email, num_reportes)
      SELECT $1, $2, email, recientes FROM datos
      WHERE recientes >= $3 AND email IS NOT NULL AND NOT ya_avisado
      RETURNING ${COLUMNAS}`, [id_servicio, id_reporte, UMBRAL_AVISO]);
    return AvisoVO.fromRow(row);
  }
}

AvisoDAO.UMBRAL_AVISO = UMBRAL_AVISO;

module.exports = AvisoDAO;
