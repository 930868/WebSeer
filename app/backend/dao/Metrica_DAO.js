// Data Access Object para la tabla Metrica. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const MetricaVO = require('../vo/Metrica_VO');

class MetricaDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_metrica, id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes FROM sisinf_p3.metrica ORDER BY id_metrica');
    return rows.map(row => MetricaVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_metrica"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_metrica, id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes FROM sisinf_p3.metrica WHERE id_metrica = $1', [id]);
    return MetricaVO.fromRow(row);
  }

  // Recibe un MetricaVO y lo introduce en la tabla metrica
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.metrica (id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes) VALUES ($1, COALESCE($2::date, CURRENT_DATE), $3, $4, $5) RETURNING id_metrica, id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes', [vo.id_servicio, vo.fecha_calculo, vo.estrellas, vo.descripcion_estado, vo.num_reportes]);
    return MetricaVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.metrica SET id_servicio = $1, fecha_calculo = COALESCE($2::date, fecha_calculo), estrellas = $3, descripcion_estado = $4, num_reportes = $5 WHERE id_metrica = $6 RETURNING id_metrica, id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes', [vo.id_servicio, vo.fecha_calculo, vo.estrellas, vo.descripcion_estado, vo.num_reportes, vo.id_metrica]);
    return MetricaVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.metrica WHERE id_metrica = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = MetricaDAO;
