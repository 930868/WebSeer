// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON.
// Utilizado como plantilla para el resto de tablas de WebSeer.

const Visita_diariaDAO = require('../dao/Visita_diaria_DAO');
const Visita_diariaVO = require('../vo/Visita_diaria_VO');

const parseId = (req) => {
  const valor = req.params.id;
  if (typeof valor !== 'string') return null;

  // Acepta tanto 'YYYY-MM-DD' como la fecha ISO devuelta por pg-promise en el JSON
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return !Number.isNaN(Date.parse(valor)) ? valor : null;
  }
  if (/^\d{4}-\d{2}-\d{2}T/.test(valor)) {
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return null;
    const dia = String(fecha.getDate()).padStart(2, '0');
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
  }
  return null;
};

const getAll = async (_, res, next) => {
  try {
    res.json(await Visita_diariaDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await Visita_diariaDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { fecha, num_visitas = null } = req.body;
    if (fecha == null) {
      return res.status(400).json({ error: 'fecha es obligatorio' });
    }
    if (num_visitas != null && (!Number.isInteger(num_visitas) || num_visitas < 0)) {
      return res.status(400).json({ error: 'num_visitas debe ser un entero no negativo' });
    }
    const created = await Visita_diariaDAO.create(new Visita_diariaVO({ fecha, num_visitas }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { num_visitas = null } = req.body;
    if (num_visitas != null && (!Number.isInteger(num_visitas) || num_visitas < 0)) {
      return res.status(400).json({ error: 'num_visitas debe ser un entero no negativo' });
    }
    const updated = await Visita_diariaDAO.update(new Visita_diariaVO({ fecha: id, num_visitas }));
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

    const deleted = await Visita_diariaDAO.delete(id);
    if (!deleted) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
