const db = require('../db/pool');
const ServicioVO = require('../vo/ServicioVO');

class ServicioDAO {
  static async findAll() {
    const rows = await db.any(`
      SELECT id_servicio, dominio_url, nombre_servicio,
             fecha_alta, id_empresa
      FROM sisinf_p3.servicio
      ORDER BY id_servicio
    `);

    return rows.map(row => ServicioVO.fromRow(row));
  }

  static async findById(id) {
    const row = await db.oneOrNone(`
      SELECT id_servicio, dominio_url, nombre_servicio,
             fecha_alta, id_empresa
      FROM sisinf_p3.servicio
      WHERE id_servicio = $1
    `, [id]);

    return ServicioVO.fromRow(row);
  }
}

module.exports = ServicioDAO;