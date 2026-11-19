// Data Access Object para la tabla Reporte. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const ReporteVO = require('../vo/Reporte_VO');

class ReporteDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any(`SELECT id_reporte, id_usuario, id_servicio, id_tipo, fecha_hora FROM sisinf_p3.reporte ORDER BY fecha_hora DESC, id_reporte DESC`);
     return rows.map(row => ReporteVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_reporte"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_reporte, id_usuario, id_servicio, id_tipo, fecha_hora FROM sisinf_p3.reporte WHERE id_reporte = $1', [id]);
    return ReporteVO.fromRow(row);
  }

  // Recibe un ReporteVO y lo introduce en la tabla reporte
  static async create(vo) {
    const row = await db.one(`INSERT INTO sisinf_p3.reporte (id_usuario, id_servicio, id_tipo, fecha_hora) VALUES ($1, $2, $3, CURRENT_TIMESTAMP) RETURNING id_reporte, id_usuario, id_servicio, id_tipo, fecha_hora`, [vo.id_usuario, vo.id_servicio, vo.id_tipo]);
    return ReporteVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.reporte SET id_usuario = $1, id_servicio = $2, id_tipo = $3, fecha_hora = COALESCE($4::timestamptz, fecha_hora) WHERE id_reporte = $5 RETURNING id_reporte, id_usuario, id_servicio, id_tipo, fecha_hora', [vo.id_usuario, vo.id_servicio, vo.id_tipo, vo.fecha_hora, vo.id_reporte]);
    return ReporteVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.reporte WHERE id_reporte = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = ReporteDAO;
