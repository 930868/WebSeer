// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const ReporteDAO = require('../dao/Reporte_DAO');
const ReporteVO = require('../vo/Reporte_VO');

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
    res.json(await ReporteDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await ReporteDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { user_id, id_servicio, id_tipo, fecha } = req.body;
    if (user_id == null || id_servicio == null || id_tipo == null || fecha == null) {
      return res.status(400).json({ error: 'user_id, id_servicio, id_tipo, fecha son obligatorios' });
    }
    const created = await ReporteDAO.create(new ReporteVO({ user_id, id_servicio, id_tipo, fecha }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { user_id, id_servicio, id_tipo, fecha } = req.body;
    if (user_id == null || id_servicio == null || id_tipo == null || fecha == null) {
      return res.status(400).json({ error: 'user_id, id_servicio, id_tipo, fecha son obligatorios' });
    }
    const updated = await ReporteDAO.update(new ReporteVO({ id_reporte: id, user_id, id_servicio, id_tipo, fecha }));
    if (updated == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const deleted = await ReporteDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
