// Data Access Object para la tabla Administrador. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const AdministradorVO = require('../vo/Administrador_VO');

class AdministradorDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_admin, num_empresas_as FROM sisinf_p3.administrador ORDER BY id_admin');
    return rows.map(row => AdministradorVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_admin"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_admin, num_empresas_as FROM sisinf_p3.administrador WHERE id_admin = $1', [id]);
    return AdministradorVO.fromRow(row);
  }

  // Recibe un AdministradorVO y lo introduce en la tabla administrador
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.administrador (id_admin, num_empresas_as) VALUES ($1, COALESCE($2, 0)) RETURNING id_admin, num_empresas_as', [vo.id_admin, vo.num_empresas_as]);
    return AdministradorVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.administrador SET num_empresas_as = COALESCE($1, num_empresas_as) WHERE id_admin = $2 RETURNING id_admin, num_empresas_as', [vo.num_empresas_as, vo.id_admin]);
    return AdministradorVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.administrador WHERE id_admin = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = AdministradorDAO;
