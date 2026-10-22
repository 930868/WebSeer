const ServicioDAO = require('../dao/ServicioDAO');

async function listar(req, res) {
  try {
    const servicios = await ServicioDAO.findAll();
    res.json(servicios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'No se pudieron consultar los servicios' });
  }
}

async function buscarPorId(req, res) {
  const valor = req.params.id;
  const id = Number(valor);

  if (!/^[1-9]\d*$/.test(valor) || !Number.isSafeInteger(id) || id > 2147483647) {
    return res.status(400).json({ error: 'El ID debe ser un entero positivo válido' });
  }

  try {
    const servicio = await ServicioDAO.findById(id);

    if (!servicio) {
      return res.status(404).json({ error: 'Servicio no encontrado' });
    }

    res.json(servicio);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'No se pudo consultar el servicio' });
  }
}

module.exports = { listar, buscarPorId };