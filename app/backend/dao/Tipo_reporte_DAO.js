// Data Access Object para la tabla Tipo_reporte. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const Tipo_reporteVO = require('../vo/Tipo_reporte_VO');

class Tipo_reporteDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_tipo, nombre, descripcion, gravedad FROM sisinf_p3.tipo_reporte ORDER BY id_tipo');
    return rows.map(row => Tipo_reporteVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_tipo"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_tipo, nombre, descripcion, gravedad FROM sisinf_p3.tipo_reporte WHERE id_tipo = $1', [id]);
    return Tipo_reporteVO.fromRow(row);
  }

  // Recibe un Tipo_reporteVO y lo introduce en la tabla tipo_reporte
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.tipo_reporte (nombre, descripcion, gravedad) VALUES ($1, $2, $3) RETURNING id_tipo, nombre, descripcion, gravedad', [vo.nombre, vo.descripcion, vo.gravedad]);
    return Tipo_reporteVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.tipo_reporte SET nombre = $1, descripcion = $2, gravedad = $3 WHERE id_tipo = $4 RETURNING id_tipo, nombre, descripcion, gravedad', [vo.nombre, vo.descripcion, vo.gravedad, vo.id_tipo]);
    return Tipo_reporteVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.tipo_reporte WHERE id_tipo = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = Tipo_reporteDAO;
