// Data Access Object para la tabla Empresa. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const EmpresaVO = require('../vo/Empresa_VO');

class EmpresaDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_empresa, nombre, email, telefono, estado_solicitud, fecha_solicitud, fecha_resolucion, id_admin_revisor FROM sisinf_p3.empresa ORDER BY id_empresa');
    return rows.map(row => EmpresaVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_empresa"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_empresa, nombre, email, telefono, estado_solicitud, fecha_solicitud, fecha_resolucion, id_admin_revisor FROM sisinf_p3.empresa WHERE id_empresa = $1', [id]);
    return EmpresaVO.fromRow(row);
  }

  // Recibe un EmpresaVO y lo introduce en la tabla empresa
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.empresa (nombre, email, telefono, estado_solicitud, fecha_solicitud, fecha_resolucion, id_admin_revisor) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id_empresa, nombre, email, telefono, estado_solicitud, fecha_solicitud, fecha_resolucion, id_admin_revisor', [vo.nombre, vo.email, vo.telefono, vo.estado_solicitud, vo.fecha_solicitud, vo.fecha_resolucion, vo.id_admin_revisor]);
    return EmpresaVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.empresa SET nombre = $1, email = $2, telefono = $3, estado_solicitud = $4, fecha_solicitud = $5, fecha_resolucion = $6, id_admin_revisor = $7 WHERE id_empresa = $8 RETURNING id_empresa, nombre, email, telefono, estado_solicitud, fecha_solicitud, fecha_resolucion, id_admin_revisor', [vo.nombre, vo.email, vo.telefono, vo.estado_solicitud, vo.fecha_solicitud, vo.fecha_resolucion, vo.id_admin_revisor, vo.id_empresa]);
    return EmpresaVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.empresa WHERE id_empresa = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = EmpresaDAO;
