// Data Access Object para la tabla Usuario_comun. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const UsuarioComunVO = require('../vo/Usuario_Comun_VO');

class UsuarioComunDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_usuario FROM sisinf_p3.usuario_comun ORDER BY id_usuario');
    return rows.map(row => UsuarioComunVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_usuario"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_usuario FROM sisinf_p3.usuario_comun WHERE id_usuario = $1', [id]);
    return UsuarioComunVO.fromRow(row);
  }

  // Recibe un UsuarioComunVO y lo introduce en la tabla usuario_comun
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.usuario_comun (id_usuario) VALUES ($1) RETURNING id_usuario', [vo.id_usuario]);
    return UsuarioComunVO.fromRow(row);
  }

  // La tabla solo tiene la clave: devuelve el VO si existe o null si no existe
  static async update(vo) {
    return UsuarioComunDAO.findById(vo.id_usuario);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.usuario_comun WHERE id_usuario = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = UsuarioComunDAO;
