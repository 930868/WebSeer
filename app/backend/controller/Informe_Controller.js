// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON
// para los informes de actividad que el administrador envía a las empresas.

const InformeDAO = require('../dao/Informe_DAO');
const InformeVO = require('../vo/Informe_VO');

const parseId = (req) => {
  const id = Number(req.params.id);
  if (Number.isInteger(id) && id > 0) {
    return id;
  } else {
    return null;
  }
};

const getAll = async (_, res, next) => {
  try {
    res.json(await InformeDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await InformeDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

// POST /api/informes -> registra un informe enviado (uno al día por empresa)
const create = async (req, res, next) => {
  try {
    const { id_empresa, email, desde = null } = req.body;
    if (!Number.isInteger(id_empresa) || id_empresa <= 0 || typeof email !== 'string' || !email || email.length > 254) {
      return res.status(400).json({ error: 'id_empresa y email son obligatorios' });
    }
    if (desde != null && Number.isNaN(new Date(desde).getTime())) {
      return res.status(400).json({ error: 'desde debe ser una fecha válida' });
    }
    const created = await InformeDAO.create(new InformeVO({ id_empresa, email, desde }));
    if (created == null) return res.status(409).json({ error: 'Ya se ha enviado un informe hoy a esta empresa.' });
    res.status(201).json(created);
  } catch (err) {
    if (err.code === '23503') return res.status(404).json({ error: 'La empresa no existe' }); /*clave foránea*/
    next(err);
  }
};

module.exports = { getAll, getById, create };
