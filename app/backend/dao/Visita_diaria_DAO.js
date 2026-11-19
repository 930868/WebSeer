// Data Access Object para la tabla Visita_diaria. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const Visita_diariaVO = require('../vo/Visita_diaria_VO');

class Visita_diariaDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT fecha, num_visitas FROM sisinf_p3.visita_diaria ORDER BY fecha');
    return rows.map(row => Visita_diariaVO.fromRow(row));
  }

  // Devuelve la fila con identificador "fecha"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT fecha, num_visitas FROM sisinf_p3.visita_diaria WHERE fecha = $1', [id]);
    return Visita_diariaVO.fromRow(row);
  }

  // Recibe un Visita_diariaVO y lo introduce en la tabla visita_diaria
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.visita_diaria (fecha, num_visitas) VALUES ($1, COALESCE($2, 0)) RETURNING fecha, num_visitas', [vo.fecha, vo.num_visitas]);
    return Visita_diariaVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.visita_diaria SET num_visitas = COALESCE($1, num_visitas) WHERE fecha = $2 RETURNING fecha, num_visitas', [vo.num_visitas, vo.fecha]);
    return Visita_diariaVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.visita_diaria WHERE fecha = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = Visita_diariaDAO;
