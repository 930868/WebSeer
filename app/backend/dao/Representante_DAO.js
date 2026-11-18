// Data Access Object para la tabla Representante. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const RepresentanteVO = require('../vo/Representante_VO');

class RepresentanteDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_rep, representante, correo, telefono, id_empresa FROM sisinf_p3.representante ORDER BY id_rep');
    return rows.map(row => RepresentanteVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_rep"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_rep, representante, correo, telefono, id_empresa FROM sisinf_p3.representante WHERE id_rep = $1', [id]);
    return RepresentanteVO.fromRow(row);
  }

  // Recibe un RepresentanteVO y lo introduce en la tabla representante
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.representante (representante, correo, telefono, id_empresa) VALUES ($1, $2, $3, $4) RETURNING id_rep, representante, correo, telefono, id_empresa', [vo.representante, vo.correo, vo.telefono, vo.id_empresa]);
    return RepresentanteVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.representante SET representante = $1, correo = $2, telefono = $3, id_empresa = $4 WHERE id_rep = $5 RETURNING id_rep, representante, correo, telefono, id_empresa', [vo.representante, vo.correo, vo.telefono, vo.id_empresa, vo.id_rep]);
    return RepresentanteVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.representante WHERE id_rep = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = RepresentanteDAO;
