// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const RepresentanteDAO = require('../dao/Representante_DAO');
const RepresentanteVO = require('../vo/Representante_VO');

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
    res.json(await RepresentanteDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await RepresentanteDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { representante, correo, telefono, id_empresa } = req.body;
    if (representante == null || correo == null || id_empresa == null) {
      return res.status(400).json({ error: 'representante, correo, id_empresa son obligatorios' });
    }
    const created = await RepresentanteDAO.create(new RepresentanteVO({ representante, correo, telefono, id_empresa }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { representante, correo, telefono, id_empresa } = req.body;
    if (representante == null || correo == null || id_empresa == null) {
      return res.status(400).json({ error: 'representante, correo, id_empresa son obligatorios' });
    }
    const updated = await RepresentanteDAO.update(new RepresentanteVO({ id_rep: id, representante, correo, telefono, id_empresa }));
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

    const deleted = await RepresentanteDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
