// Enrutador global de las peticiones HTTP para vincular una petición por URL con su respectiva petición a la base de datos
// gestionada por el controlador

const express = require('express');

const ServicioController = require('./controller/Servicio_Controller');
const AdministradorController = require('./controller/Administrador_Controller');
const UsuarioController = require('./controller/Usuario_Controller');
const UsuarioComunController = require('./controller/Usuario_Comun_Controller');
const VisitaDiariaController = require('./controller/Visita_diaria_Controller');
const EmpresaController = require('./controller/Empresa_Controller');
const SolicitudAsociacionController = require('./controller/Solicitud_Asociacion_Controller');
const TipoReporteController = require('./controller/Tipo_reporte_Controller');
const ReporteController = require('./controller/Reporte_Controller');
const MetricaController = require('./controller/Metrica_Controller');
const AvisoController = require('./controller/Aviso_Controller');
const InformeController = require('./controller/Informe_Controller');

const router = express.Router();

router.get('/api/administradores', AdministradorController.getAll);
router.get('/api/administradores/:id', AdministradorController.getById);
router.post('/api/administradores', AdministradorController.create);
router.put('/api/administradores/:id', AdministradorController.update);
router.delete('/api/administradores/:id', AdministradorController.remove);

router.get('/api/usuarios', UsuarioController.getAll);
router.get('/api/usuarios/:id', UsuarioController.getById);
router.post('/api/usuarios', UsuarioController.create);
router.put('/api/usuarios/:id', UsuarioController.update);
router.delete('/api/usuarios/:id', UsuarioController.remove);

router.get('/api/usuarios_comunes', UsuarioComunController.getAll);
router.get('/api/usuarios_comunes/:id', UsuarioComunController.getById);
router.post('/api/usuarios_comunes', UsuarioComunController.create);
router.put('/api/usuarios_comunes/:id', UsuarioComunController.update);
router.delete('/api/usuarios_comunes/:id', UsuarioComunController.remove);

router.get('/api/visitas_diarias', VisitaDiariaController.getAll);
router.get('/api/visitas_diarias/:id', VisitaDiariaController.getById);
router.post('/api/visitas_diarias', VisitaDiariaController.create);
router.put('/api/visitas_diarias/:id', VisitaDiariaController.update);
router.delete('/api/visitas_diarias/:id', VisitaDiariaController.remove);

router.get('/api/empresas', EmpresaController.getAll);
router.get('/api/empresas/:id', EmpresaController.getById);
router.post('/api/empresas', EmpresaController.create);
router.put('/api/empresas/:id', EmpresaController.update);
router.delete('/api/empresas/:id', EmpresaController.remove);

router.get('/api/servicios', ServicioController.getAll);
router.get('/api/servicios/:id', ServicioController.getById);
router.post('/api/servicios', ServicioController.create);
router.put('/api/servicios/:id', ServicioController.update);
router.delete('/api/servicios/:id', ServicioController.remove);

router.get('/api/solicitudes_asociacion', SolicitudAsociacionController.getAll);
router.get('/api/solicitudes_asociacion/:id', SolicitudAsociacionController.getById);
router.post('/api/solicitudes_asociacion', SolicitudAsociacionController.create);
router.put('/api/solicitudes_asociacion/:id', SolicitudAsociacionController.update);
router.delete('/api/solicitudes_asociacion/:id', SolicitudAsociacionController.remove);

router.get('/api/tipos_reporte', TipoReporteController.getAll);
router.get('/api/tipos_reporte/:id', TipoReporteController.getById);
router.post('/api/tipos_reporte', TipoReporteController.create);
router.put('/api/tipos_reporte/:id', TipoReporteController.update);
router.delete('/api/tipos_reporte/:id', TipoReporteController.remove);

router.get('/api/reportes', ReporteController.getAll);
router.get('/api/reportes/:id', ReporteController.getById);
router.post('/api/reportes', ReporteController.create);
router.put('/api/reportes/:id', ReporteController.update);
router.delete('/api/reportes/:id', ReporteController.remove);

router.get('/api/metricas', MetricaController.getAll);
router.get('/api/metricas/:id', MetricaController.getById);
router.post('/api/metricas', MetricaController.create);
router.put('/api/metricas/:id', MetricaController.update);
router.delete('/api/metricas/:id', MetricaController.remove);

// Avisos a empresas (solo lectura: los crea el backend al recibir reportes)
router.get('/api/avisos', AvisoController.getAll);
router.get('/api/avisos/:id', AvisoController.getById);

// Informes de actividad enviados a las empresas (el correo lo manda el navegador con EmailJS)
router.get('/api/informes', InformeController.getAll);
router.get('/api/informes/:id', InformeController.getById);
router.post('/api/informes', InformeController.create);

module.exports = router;
