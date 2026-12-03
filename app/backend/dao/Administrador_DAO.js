// Data Access Object para la tabla Administrador. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const AdministradorVO = require('../vo/Administrador_VO');

class AdministradorDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_admin FROM sisinf_p3.administrador ORDER BY id_admin');
    return rows.map(row => AdministradorVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_admin"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_admin FROM sisinf_p3.administrador WHERE id_admin = $1', [id]);
    return AdministradorVO.fromRow(row);
  }

  // Recibe un AdministradorVO y lo introduce en la tabla administrador
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.administrador (id_admin) VALUES ($1) RETURNING id_admin', [vo.id_admin]);
    return AdministradorVO.fromRow(row);
  }

  // La tabla solo tiene la clave: devuelve el VO si existe o null si no existe
  static async update(vo) {
    return AdministradorDAO.findById(vo.id_admin);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.administrador WHERE id_admin = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = AdministradorDAO;
