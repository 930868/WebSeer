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

const textoOpcional = (valor, max) => valor == null || (typeof valor === 'string' && valor.length <= max);

const datosValidos = (telefono, id_representante, persona_contacto, email_avisos) => {
  if (telefono != null && (typeof telefono !== 'string' || telefono.length > 9)) return false;
  if (id_representante != null && (!Number.isInteger(id_representante) || id_representante <= 0)) return false;
  if (!textoOpcional(persona_contacto, 100) || !textoOpcional(email_avisos, 254)) return false;
  return true;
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
    const { nombre, email_contacto, telefono = null, id_representante = null, persona_contacto = null, email_avisos = null } = req.body;
    if (nombre == null || email_contacto == null) {
      return res.status(400).json({ error: 'nombre, email_contacto son obligatorios' });
    }
    if (!datosValidos(telefono, id_representante, persona_contacto, email_avisos)) {
      return res.status(400).json({ error: 'telefono, id_representante, persona_contacto o email_avisos no válidos' });
    }
    const created = await EmpresaDAO.create(new EmpresaVO({ nombre, email_contacto, telefono, id_representante, persona_contacto, email_avisos }));
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const { nombre, email_contacto, telefono = null, id_representante = null, persona_contacto = null, email_avisos = null } = req.body;
    if (nombre == null || email_contacto == null) {
      return res.status(400).json({ error: 'nombre, email_contacto son obligatorios' });
    }
    if (!datosValidos(telefono, id_representante, persona_contacto, email_avisos)) {
      return res.status(400).json({ error: 'telefono, id_representante, persona_contacto o email_avisos no válidos' });
    }
    const updated = await EmpresaDAO.update(new EmpresaVO({ id_empresa: id, nombre, email_contacto, telefono, id_representante, persona_contacto, email_avisos }));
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
