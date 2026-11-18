// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const Tipo_reporteDAO = require('../dao/Tipo_reporte_DAO');
const Tipo_reporteVO = require('../vo/Tipo_reporte_VO');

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
    res.json(await Tipo_reporteDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await Tipo_reporteDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { nombre, descripcion, gravedad } = req.body;
    if (nombre == null || gravedad == null) {
      return res.status(400).json({ error: 'nombre, gravedad son obligatorios' });
    }
    const created = await Tipo_reporteDAO.create(new Tipo_reporteVO({ nombre, descripcion, gravedad }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { nombre, descripcion, gravedad } = req.body;
    if (nombre == null || gravedad == null) {
      return res.status(400).json({ error: 'nombre, gravedad son obligatorios' });
    }
    const updated = await Tipo_reporteDAO.update(new Tipo_reporteVO({ id_tipo: id, nombre, descripcion, gravedad }));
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

    const deleted = await Tipo_reporteDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
