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
    const { id_admin, num_empresas_as = null } = req.body;
    if (!Number.isInteger(id_admin) || id_admin <= 0) {
      return res.status(400).json({ error: 'id_admin debe ser un entero positivo' });
    }
    if (num_empresas_as != null && (!Number.isInteger(num_empresas_as) || num_empresas_as < 0)) {
      return res.status(400).json({ error: 'num_empresas_as debe ser un entero no negativo' });
    }
    const created = await AdministradorDAO.create(new AdministradorVO({ id_admin, num_empresas_as }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { num_empresas_as = null } = req.body;
    if (num_empresas_as != null && (!Number.isInteger(num_empresas_as) || num_empresas_as < 0)) {
      return res.status(400).json({ error: 'num_empresas_as debe ser un entero no negativo' });
    }
    const updated = await AdministradorDAO.update(new AdministradorVO({ id_admin: id, num_empresas_as }));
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
