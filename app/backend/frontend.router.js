const express = require('express');
const path = require('path');

const router = express.Router();

// Servir HTML,CSS y JS
router.use(express.static(path.join(__dirname, '..', 'views')))

const view = (name) => (req, res) =>
  res.sendFile(path.join(__dirname, '..', 'frontend', name));

// Usuarios normales
router.get('/about', view('about.html'));
router.get('/empresa-perfil', view('empresa_perfil.html'));
router.get('/empresa-servicio', view('empresa-servicio.html'));
router.get('/empresa', view('empresa.html'));
router.get('/login', view('login.html'));
router.get('/registro', view('registro.html'));
router.get('/reportar', view('reportar.html'));
router.get('/servicio', view('servicio.html'));

// Administrador
router.get('/admin/', view('admin/index.html'));
router.get('/admin/informes', view('admin/informes.html'));
router.get('/admin/resumen', view('admin/resumen.html'));
router.get('/admin/servicio', view('admin/servicio.html'));
router.get('/admin/servicios', view('admin/servicios.html'));
router.get('/admin/solicitudes', view('admin/solicitudes.html'));

module.exports = router;