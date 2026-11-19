// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const UsuarioComunDAO = require('../dao/Usuario_Comun_DAO');
const UsuarioComunVO = require('../vo/Usuario_Comun_VO');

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
    res.json(await UsuarioComunDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await UsuarioComunDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { id_usuario, telefono = null } = req.body;
    if (!Number.isInteger(id_usuario) || id_usuario <= 0) {
      return res.status(400).json({ error: 'id_usuario debe ser un entero positivo' });
    }
    if (telefono != null && (typeof telefono !== 'string' || telefono.length > 9)) {
      return res.status(400).json({ error: 'telefono debe ser texto de máximo 9 caracteres' });
    }
    const created = await UsuarioComunDAO.create(new UsuarioComunVO({ id_usuario, telefono }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { telefono = null } = req.body;
    if (telefono != null && (typeof telefono !== 'string' || telefono.length > 9)) {
      return res.status(400).json({ error: 'telefono debe ser texto de máximo 9 caracteres' });
    }
    const updated = await UsuarioComunDAO.update(new UsuarioComunVO({ id_usuario: id, telefono }));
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

    const deleted = await UsuarioComunDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
