// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const AdministradorDAO = require('../dao/Administrador_DAO');
const AdministradorVO = require('../vo/Administrador_VO');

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
    res.json(await AdministradorDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await AdministradorDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { email, contrasena, num_empresas_as, nombre, fecha_alta } = req.body;
    if (email == null || contrasena == null || num_empresas_as == null || nombre == null || fecha_alta == null) {
      return res.status(400).json({ error: 'email, contrasena, num_empresas_as, nombre, fecha_alta son obligatorios' });
    }
    const created = await AdministradorDAO.create(new AdministradorVO({ email, contrasena, num_empresas_as, nombre, fecha_alta }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { email, contrasena, num_empresas_as, nombre, fecha_alta } = req.body;
    if (email == null || contrasena == null || num_empresas_as == null || nombre == null || fecha_alta == null) {
      return res.status(400).json({ error: 'email, contrasena, num_empresas_as, nombre, fecha_alta son obligatorios' });
    }
    const updated = await AdministradorDAO.update(new AdministradorVO({ id_admin: id, email, contrasena, num_empresas_as, nombre, fecha_alta }));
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

    const deleted = await AdministradorDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
