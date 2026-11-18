// Data Access Object para la tabla Test. Utilizado como plantilla para el resto de tablas de WebSeer
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const TestVO = require('../vo/TestVO');

class TestDAO {
  
  // Devuelve la tabla entera
  static async findAll() {
    const rows = await db.any('SELECT id_servicio, dominio_url, nombre_servicio FROM sisinf_p3.servicio');
    return rows.map(TestVO.fromRow);
  }

  // Devuelve la fila con identificador "id"
  static async findById(id) {
    const row = await db.oneOrNone('SELECT id, name, email FROM sisinf_p3.test WHERE id = $1', [id]);
    return TestVO.fromRow(row);
  }

  // Recibe un TestVO y lo introduce en la tabla Test
  static async create(vo) {
    const row = await db.one('INSERT INTO sisinf_p3.test (name, email) VALUES ($1, $2) RETURNING id, name, email', [vo.name, vo.email]);
    return TestVO.fromRow(row);
  }

  // Devuelve el VO actualizado o null si no existe
  static async update(vo) {
    const row = await db.oneOrNone('UPDATE sisinf_p3.test SET name = $1, email = $2 WHERE id = $3 RETURNING id, name, email', [vo.name, vo.email, vo.id]);
    return TestVO.fromRow(row);
  }

  // Devuelve true si se eliminó alguna fila
  static async delete(id) {
    const result = await db.result('DELETE FROM sisinf_p3.test WHERE id = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = TestDAO;