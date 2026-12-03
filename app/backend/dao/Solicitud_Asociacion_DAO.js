// Data Access Object para la tabla Solicitud_asociacion. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const SolicitudAsociacionVO = require('../vo/Solicitud_Asociacion_VO');

const COLUMNAS = 'id_solicitud, id_empresa, id_servicio, id_admin, estado, fecha_solicitud, fecha_revision, notificaciones';

class SolicitudAsociacionDAO {

  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any(`SELECT ${COLUMNAS} FROM sisinf_p3.solicitud_asociacion ORDER BY id_solicitud`);
    return rows.map(row => SolicitudAsociacionVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_solicitud"
  static async findById(id) {
    const row = await db.oneOrNone(`SELECT ${COLUMNAS} FROM sisinf_p3.solicitud_asociacion WHERE id_solicitud = $1`, [id]);
    return SolicitudAsociacionVO.fromRow(row);
  }

  // Recibe un SolicitudAsociacionVO y lo introduce en la tabla solicitud_asociacion
  // (si no se indica, las notificaciones empiezan activadas)
  static async create(vo) {
    const row = await db.one(`INSERT INTO sisinf_p3.solicitud_asociacion (id_empresa, id_servicio, id_admin, estado, fecha_solicitud, fecha_revision, notificaciones) VALUES ($1, $2, $3, $4, $5::date, $6::date, COALESCE($7::boolean, TRUE)) RETURNING ${COLUMNAS}`, [vo.id_empresa, vo.id_servicio, vo.id_admin, vo.estado, vo.fecha_solicitud, vo.fecha_revision, vo.notificaciones]);
    return SolicitudAsociacionVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  // (si no se indica "notificaciones", se conserva el valor que tenía)
  static async update(vo) {
    const row = await db.oneOrNone(`UPDATE sisinf_p3.solicitud_asociacion SET id_empresa = $1, id_servicio = $2, id_admin = $3, estado = $4, fecha_solicitud = $5::date, fecha_revision = $6::date, notificaciones = COALESCE($7::boolean, notificaciones) WHERE id_solicitud = $8 RETURNING ${COLUMNAS}`, [vo.id_empresa, vo.id_servicio, vo.id_admin, vo.estado, vo.fecha_solicitud, vo.fecha_revision, vo.notificaciones, vo.id_solicitud]);
    return SolicitudAsociacionVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.solicitud_asociacion WHERE id_solicitud = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = SolicitudAsociacionDAO;
