// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const MetricaDAO = require('../dao/Metrica_DAO');
const MetricaVO = require('../vo/Metrica_VO');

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
    res.json(await MetricaDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await MetricaDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes } = req.body;
    if (id_servicio == null || fecha_calculo == null || estrellas == null || num_reportes == null) {
      return res.status(400).json({ error: 'id_servicio, fecha_calculo, estrellas, num_reportes son obligatorios' });
    }
    const created = await MetricaDAO.create(new MetricaVO({ id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes } = req.body;
    if (id_servicio == null || fecha_calculo == null || estrellas == null || num_reportes == null) {
      return res.status(400).json({ error: 'id_servicio, fecha_calculo, estrellas, num_reportes son obligatorios' });
    }
    const updated = await MetricaDAO.update(new MetricaVO({ id_metrica: id, id_servicio, fecha_calculo, estrellas, descripcion_estado, num_reportes }));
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

    const deleted = await MetricaDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
