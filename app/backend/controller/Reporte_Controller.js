// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const ReporteDAO = require('../dao/Reporte_DAO');
const ReporteVO = require('../vo/Reporte_VO');
const AvisoDAO = require('../dao/Aviso_DAO');

const parseId = (req) => {
  const id = Number(req.params.id);
  if (Number.isInteger(id) && id > 0) {
    return id;
  } else {
    return null;
  }
};

const esId = (valor) => Number.isInteger(valor) && valor > 0;

const getAll = async (_, res, next) => {
  try {
    res.json(await ReporteDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await ReporteDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { id_usuario, id_servicio, id_tipo, fecha_hora = null } = req.body;
    if (!esId(id_usuario) || !esId(id_servicio) || !esId(id_tipo)) {
      return res.status(400).json({ error: 'id_usuario, id_servicio, id_tipo son obligatorios y deben ser enteros positivos' });
    }
    const created = await ReporteDAO.create(new ReporteVO({ id_usuario, id_servicio, id_tipo, fecha_hora }));

    // Con cada reporte nuevo se comprueba si el servicio ha llegado al umbral de aviso.
    // Si esta comprobación falla, el reporte ya está guardado: solo se anota el error.
    try {
      await AvisoDAO.registrarSiProcede(created.id_servicio, created.id_reporte);
    } catch (err) {
      console.error('No se ha podido comprobar el aviso del servicio', created.id_servicio, err);
    }

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { id_usuario, id_servicio, id_tipo, fecha_hora = null } = req.body;
    if (!esId(id_usuario) || !esId(id_servicio) || !esId(id_tipo)) {
      return res.status(400).json({ error: 'id_usuario, id_servicio, id_tipo son obligatorios y deben ser enteros positivos' });
    }
    const updated = await ReporteDAO.update(new ReporteVO({ id_reporte: id, id_usuario, id_servicio, id_tipo, fecha_hora }));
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

    const deleted = await ReporteDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
