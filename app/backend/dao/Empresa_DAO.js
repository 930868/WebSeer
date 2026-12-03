// Data Access Object para la tabla Empresa. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const EmpresaVO = require('../vo/Empresa_VO');

const COLUMNAS = 'id_empresa, nombre, telefono, email_contacto, id_representante, persona_contacto, email_avisos';

class EmpresaDAO {

  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any(`SELECT ${COLUMNAS} FROM sisinf_p3.empresa ORDER BY id_empresa`);
    return rows.map(row => EmpresaVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_empresa"
  static async findById(id) {
    const row = await db.oneOrNone(`SELECT ${COLUMNAS} FROM sisinf_p3.empresa WHERE id_empresa = $1`, [id]);
    return EmpresaVO.fromRow(row);
  }

  // Recibe un EmpresaVO y lo introduce en la tabla empresa
  static async create(vo) {
    const row = await db.one(`INSERT INTO sisinf_p3.empresa (nombre, telefono, email_contacto, id_representante, persona_contacto, email_avisos) VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNAS}`, [vo.nombre, vo.telefono, vo.email_contacto, vo.id_representante, vo.persona_contacto, vo.email_avisos]);
    return EmpresaVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone(`UPDATE sisinf_p3.empresa SET nombre = $1, telefono = $2, email_contacto = $3, id_representante = $4, persona_contacto = $5, email_avisos = $6 WHERE id_empresa = $7 RETURNING ${COLUMNAS}`, [vo.nombre, vo.telefono, vo.email_contacto, vo.id_representante, vo.persona_contacto, vo.email_avisos, vo.id_empresa]);
    return EmpresaVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.empresa WHERE id_empresa = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = EmpresaDAO;
