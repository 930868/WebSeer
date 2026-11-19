// Data Access Object para la tabla Usuario. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const UsuarioVO = require('../vo/Usuario_VO');

class UsuarioDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_usuario, email, contrasena, nombre, fecha_registro, activo, rol FROM sisinf_p3.usuario ORDER BY id_usuario');
    return rows.map(row => UsuarioVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_usuario"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id_usuario, email, contrasena, nombre, fecha_registro, activo, rol FROM sisinf_p3.usuario WHERE id_usuario = $1', [id]);
    return UsuarioVO.fromRow(row);
  }

  // Comprueba que existe un usuario activo con esas credenciales y ese rol
  static async authenticate(email, contrasena, rol = null) {
    const row = await db.oneOrNone('SELECT id_usuario, email, contrasena, nombre, fecha_registro, activo, rol FROM sisinf_p3.usuario WHERE email = $1 AND contrasena = $2 AND ($3::text IS NULL OR rol = $3) AND activo IS NOT FALSE', [email, contrasena, rol]);
    return UsuarioVO.fromRow(row);
  }

  // Recibe un UsuarioVO y lo introduce en la tabla usuario
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.usuario (email, contrasena, nombre, fecha_registro, activo, rol) VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE), $5, $6) RETURNING id_usuario, email, contrasena, nombre, fecha_registro, activo, rol', [vo.email, vo.contrasena, vo.nombre, vo.fecha_registro, vo.activo, vo.rol]);
    return UsuarioVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.usuario SET email = $1, contrasena = $2, nombre = $3, fecha_registro = COALESCE($4::date, fecha_registro), activo = $5, rol = $6 WHERE id_usuario = $7 RETURNING id_usuario, email, contrasena, nombre, fecha_registro, activo, rol', [vo.email, vo.contrasena, vo.nombre, vo.fecha_registro, vo.activo, vo.rol, vo.id_usuario]);
    return UsuarioVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.usuario WHERE id_usuario = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = UsuarioDAO;
