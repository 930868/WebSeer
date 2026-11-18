// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const EmpresaDAO = require('../dao/Empresa_DAO');
const EmpresaVO = require('../vo/Empresa_VO');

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
    res.json(await EmpresaDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await EmpresaDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { nombre, email, telefono, estado_solicitud, fecha_solicitud, fecha_resolucion, id_admin_revisor } = req.body;
    if (nombre == null || email == null || estado_solicitud == null || fecha_solicitud == null) {
      return res.status(400).json({ error: 'nombre, email, estado_solicitud, fecha_solicitud son obligatorios' });
    }
    const created = await EmpresaDAO.create(new EmpresaVO({ nombre, email, telefono, estado_solicitud, fecha_solicitud, fecha_resolucion, id_admin_revisor }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { nombre, email, telefono, estado_solicitud, fecha_solicitud, fecha_resolucion, id_admin_revisor } = req.body;
    if (nombre == null || email == null || estado_solicitud == null || fecha_solicitud == null) {
      return res.status(400).json({ error: 'nombre, email, estado_solicitud, fecha_solicitud son obligatorios' });
    }
    const updated = await EmpresaDAO.update(new EmpresaVO({ id_empresa: id, nombre, email, telefono, estado_solicitud, fecha_solicitud, fecha_resolucion, id_admin_revisor }));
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

    const deleted = await EmpresaDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
