// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const UsuarioDAO = require('../dao/Usuario_DAO');
const UsuarioVO = require('../vo/Usuario_VO');

const parseId = (req) => {
  const id = Number(req.params.id);
  if (Number.isInteger(id) && id > 0) {
    return id;
  } else {
    return null;
  }
};

const datosValidos = (activo, rol) => {
  if (activo != null && typeof activo !== 'boolean') return false;
  if (rol != null && (typeof rol !== 'string' || rol.length > 64)) return false;
  return true;
};

const getAll = async (_, res, next) => {
  try {
    res.json(await UsuarioDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await UsuarioDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { email, contrasena, nombre, fecha_registro = null, activo = null, rol = null } = req.body;
    if (email == null || contrasena == null || nombre == null) {
      return res.status(400).json({ error: 'email, contrasena, nombre son obligatorios' });
    }
    if (!datosValidos(activo, rol)) {
      return res.status(400).json({ error: 'activo debe ser booleano y rol texto de máximo 64 caracteres' });
    }
    const created = await UsuarioDAO.create(new UsuarioVO({ email, contrasena, nombre, fecha_registro, activo, rol }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { email, contrasena, nombre, fecha_registro = null, activo = null, rol = null } = req.body;
    if (email == null || contrasena == null || nombre == null) {
      return res.status(400).json({ error: 'email, contrasena, nombre son obligatorios' });
    }
    if (!datosValidos(activo, rol)) {
      return res.status(400).json({ error: 'activo debe ser booleano y rol texto de máximo 64 caracteres' });
    }
    const updated = await UsuarioDAO.update(new UsuarioVO({ id_usuario: id, email, contrasena, nombre, fecha_registro, activo, rol }));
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

    const deleted = await UsuarioDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

const authenticateUser = async (req, res, next) => {
  try {
    const { email, contrasena } = req.body;
    if (email == null || contrasena == null) return res.status(400).json({ error: 'Campos inválidos' });

    const vo = await UsuarioDAO.authenticate(email, contrasena, 'comun');
    if (vo == null) return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const authenticateAdmin = async (req, res, next) => {
  try {
    const { email, contrasena } = req.body;
    if (email == null || contrasena == null) return res.status(400).json({ error: 'Campos inválidos' });

    const vo = await UsuarioDAO.authenticate(email, contrasena, 'admin');
    if (vo == null) return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove, authenticateUser, authenticateAdmin };
