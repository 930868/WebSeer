// Data Access Object para la tabla Servicio. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const ServicioVO = require('../vo/Servicio_VO');

class ServicioDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_servicio, dominio_url, nombre_servicio, estado_descripcion, num_reportes, fecha_alta FROM sisinf_p3.servicio ORDER BY id_servicio');
    return rows.map(row => ServicioVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_servicio"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_servicio, dominio_url, nombre_servicio, estado_descripcion, num_reportes, fecha_alta FROM sisinf_p3.servicio WHERE id_servicio = $1', [id]);
    return ServicioVO.fromRow(row);
  }

  // Recibe un ServicioVO y lo introduce en la tabla servicio
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.servicio (dominio_url, nombre_servicio, estado_descripcion, num_reportes, fecha_alta) VALUES ($1, $2, $3, $4, $5) RETURNING id_servicio, dominio_url, nombre_servicio, estado_descripcion, num_reportes, fecha_alta', [vo.dominio_url, vo.nombre_servicio, vo.estado_descripcion, vo.num_reportes, vo.fecha_alta]);
    return ServicioVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.servicio SET dominio_url = $1, nombre_servicio = $2, estado_descripcion = $3, num_reportes = $4, fecha_alta = $5 WHERE id_servicio = $6 RETURNING id_servicio, dominio_url, nombre_servicio, estado_descripcion, num_reportes, fecha_alta', [vo.dominio_url, vo.nombre_servicio, vo.estado_descripcion, vo.num_reportes, vo.fecha_alta, vo.id_servicio]);
    return ServicioVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.servicio WHERE id_servicio = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = ServicioDAO;
