// Data Access Object para la tabla Informe (informes de actividad enviados a las empresas).
// Esta interfaz permite abstraer las peticiones SQL a la base de datos.


const db = require('../db/pool');
const InformeVO = require('../vo/Informe_VO');

const COLUMNAS = 'id_informe, id_empresa, fecha_hora, email, desde';

class InformeDAO {

  // Devuelve la tabla entera (los más recientes primero)
  static async findAll() {
    const rows = await db.any(`SELECT ${COLUMNAS} FROM sisinf_p3.informe ORDER BY fecha_hora DESC, id_informe DESC`);
    return rows.map(row => InformeVO.fromRow(row));
  }

  // Devuelve la fila con identificador "id_informe"
  static async findById(id) {
    const row = await db.oneOrNone(`SELECT ${COLUMNAS} FROM sisinf_p3.informe WHERE id_informe = $1`, [id]);
    return InformeVO.fromRow(row);
  }

  // Registra un informe enviado. Solo se permite uno al día por empresa (día de España):
  // si ya hay uno hoy no inserta nada y devuelve null.
  static async create(vo) {
    const row = await db.oneOrNone(`
      INSERT INTO sisinf_p3.informe (id_empresa, email, desde)
      SELECT $1, $2, $3::timestamptz
      WHERE NOT EXISTS (
        SELECT 1 FROM sisinf_p3.informe
        WHERE id_empresa = $1
          AND (fecha_hora AT TIME ZONE 'Europe/Madrid')::date = (now() AT TIME ZONE 'Europe/Madrid')::date
      )
      RETURNING ${COLUMNAS}`, [vo.id_empresa, vo.email, vo.desde]);
    return InformeVO.fromRow(row);
  }
}

module.exports = InformeDAO;
