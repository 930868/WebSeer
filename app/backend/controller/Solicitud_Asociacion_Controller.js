// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const SolicitudAsociacionDAO = require('../dao/Solicitud_Asociacion_DAO');
const SolicitudAsociacionVO = require('../vo/Solicitud_Asociacion_VO');

const parseId = (req) => {
  const id = Number(req.params.id);
  if (Number.isInteger(id) && id > 0) {
    return id;
  } else {
    return null;
  }
};

const esIdOpcional = (valor) => valor == null || (Number.isInteger(valor) && valor > 0);

const esFecha = (valor) => {
  if (valor == null) return true;
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(valor);
};

const datosValidos = (id_empresa, id_servicio, id_admin, estado, fecha_solicitud, fecha_revision, notificaciones) => {
  if (!Number.isInteger(id_empresa) || id_empresa <= 0) return false;
  if (!Number.isInteger(id_servicio) || id_servicio <= 0) return false;
  if (!esIdOpcional(id_admin)) return false;
  if (estado != null && (typeof estado !== 'string' || estado.length > 256)) return false;
  if (!esFecha(fecha_solicitud) || !esFecha(fecha_revision)) return false;
  if (fecha_revision != null && fecha_solicitud != null && fecha_revision < fecha_solicitud) return false;
  if (notificaciones != null && typeof notificaciones !== 'boolean') return false;
  return true;
};

const getAll = async (_, res, next) => {
  try {
    res.json(await SolicitudAsociacionDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await SolicitudAsociacionDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { id_empresa = null, id_servicio = null, id_admin = null, estado = null, fecha_solicitud = null, fecha_revision = null, notificaciones = null } = req.body;
    if (!datosValidos(id_empresa, id_servicio, id_admin, estado, fecha_solicitud, fecha_revision, notificaciones)) {
      return res.status(400).json({ error: 'id_empresa e id_servicio son obligatorios; el resto de datos deben ser válidos' });
    }
    const created = await SolicitudAsociacionDAO.create(new SolicitudAsociacionVO({ id_empresa, id_servicio, id_admin, estado, fecha_solicitud, fecha_revision, notificaciones }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { id_empresa = null, id_servicio = null, id_admin = null, estado = null, fecha_solicitud = null, fecha_revision = null, notificaciones = null } = req.body;
    if (!datosValidos(id_empresa, id_servicio, id_admin, estado, fecha_solicitud, fecha_revision, notificaciones)) {
      return res.status(400).json({ error: 'id_empresa e id_servicio son obligatorios; el resto de datos deben ser válidos' });
    }
    const updated = await SolicitudAsociacionDAO.update(new SolicitudAsociacionVO({ id_solicitud: id, id_empresa, id_servicio, id_admin, estado, fecha_solicitud, fecha_revision, notificaciones }));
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

    const deleted = await SolicitudAsociacionDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
