// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const ServicioDAO = require('../dao/Servicio_DAO');
const ServicioVO = require('../vo/Servicio_VO');

const parseId = (req) => {
  const id = Number(req.params.id);
  if (Number.isInteger(id) && id > 0) {
    return id;
  } else {
    return null;
  }
};

const descripcionValida = (estado_descripcion) =>
  estado_descripcion == null || (typeof estado_descripcion === 'string' && estado_descripcion.length <= 2048);

const getAll = async (_, res, next) => {
  try {
    res.json(await ServicioDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await ServicioDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { dominio_url, nombre_servicio, fecha_alta, estado_descripcion = null } = req.body;
    if (dominio_url == null || nombre_servicio == null || fecha_alta == null) {
      return res.status(400).json({ error: 'dominio_url, nombre_servicio, fecha_alta son obligatorios' });
    }
    if (!descripcionValida(estado_descripcion)) {
      return res.status(400).json({ error: 'estado_descripcion no válido' });
    }
    const created = await ServicioDAO.create(new ServicioVO({ dominio_url, nombre_servicio, fecha_alta, estado_descripcion }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { dominio_url, nombre_servicio, fecha_alta, estado_descripcion = null } = req.body;
    if (dominio_url == null || nombre_servicio == null || fecha_alta == null) {
      return res.status(400).json({ error: 'dominio_url, nombre_servicio, fecha_alta son obligatorios' });
    }
    if (!descripcionValida(estado_descripcion)) {
      return res.status(400).json({ error: 'estado_descripcion no válido' });
    }
    const updated = await ServicioDAO.update(new ServicioVO({ id_servicio: id, dominio_url, nombre_servicio, fecha_alta, estado_descripcion }));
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

    const deleted = await ServicioDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
