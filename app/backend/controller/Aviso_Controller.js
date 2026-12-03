// Controlador que gestiona las peticiones HTTP y la serialización de datos en JSON
// para los avisos. Es de solo lectura: los avisos los crea el backend al recibir reportes
// (ver Reporte_Controller.create y Aviso_DAO.registrarSiProcede).

const AvisoDAO = require('../dao/Aviso_DAO');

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
    res.json(await AvisoDAO.findAll());
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = parseId(req);
    if (id == null) return res.status(400).json({ error: 'Id no válido' });

    const vo = await AvisoDAO.findById(id);
    if (vo == null) return res.status(404).json({ error: 'No encontrado' });
    res.json(vo);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById };
