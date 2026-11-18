// Enrutador global de las peticiones HTTP para vincular una petición por URL con su respectiva petición a la base de datos
// gestionada por el controlador

const express = require('express');

const ServicioController = require('./controller/Servicio_Controller');
const AdministradorController = require('./controller/Administrador_Controller');
const UsuarioController = require('./controller/Usuario_Controller');
const VisitaDiariaController = require('./controller/Visita_diaria_Controller');
const EmpresaController = require('./controller/Empresa_Controller');
const RepresentanteController = require('./controller/Representante_Controller');
const TipoReporteController = require('./controller/Tipo_reporte_Controller');
const ReporteController = require('./controller/Reporte_Controller');
const MetricaController = require('./controller/Metrica_Controller');

const router = express.Router();

router.get('/administradores', AdministradorController.getAll);
router.get('/administradores/:id', AdministradorController.getById);
router.post('/administradores', AdministradorController.create);
router.put('/administradores/:id', AdministradorController.update);
router.delete('/administradores/:id', AdministradorController.remove);

router.get('/usuarios', UsuarioController.getAll);
router.get('/usuarios/:id', UsuarioController.getById);
router.post('/usuarios', UsuarioController.create);
router.put('/usuarios/:id', UsuarioController.update);
router.delete('/usuarios/:id', UsuarioController.remove);

router.get('/visitas_diarias', VisitaDiariaController.getAll);
router.get('/visitas_diarias/:id', VisitaDiariaController.getById);
router.post('/visitas_diarias', VisitaDiariaController.create);
router.put('/visitas_diarias/:id', VisitaDiariaController.update);
router.delete('/visitas_diarias/:id', VisitaDiariaController.remove);

router.get('/empresas', EmpresaController.getAll);
router.get('/empresas/:id', EmpresaController.getById);
router.post('/empresas', EmpresaController.create);
router.put('/empresas/:id', EmpresaController.update);
router.delete('/empresas/:id', EmpresaController.remove);

router.get('/representantes', RepresentanteController.getAll);
router.get('/representantes/:id', RepresentanteController.getById);
router.post('/representantes', RepresentanteController.create);
router.put('/representantes/:id', RepresentanteController.update);
router.delete('/representantes/:id', RepresentanteController.remove);

router.get('/servicios', ServicioController.getAll);
router.get('/servicios/:id', ServicioController.getById);
router.post('/servicios', ServicioController.create);
router.put('/servicios/:id', ServicioController.update);
router.delete('/servicios/:id', ServicioController.remove);

router.get('/tipos_reporte', TipoReporteController.getAll);
router.get('/tipos_reporte/:id', TipoReporteController.getById);
router.post('/tipos_reporte', TipoReporteController.create);
router.put('/tipos_reporte/:id', TipoReporteController.update);
router.delete('/tipos_reporte/:id', TipoReporteController.remove);

router.get('/reportes', ReporteController.getAll);
router.get('/reportes/:id', ReporteController.getById);
router.post('/reportes', ReporteController.create);
router.put('/reportes/:id', ReporteController.update);
router.delete('/reportes/:id', ReporteController.remove);

router.get('/metricas', MetricaController.getAll);
router.get('/metricas/:id', MetricaController.getById);
router.post('/metricas', MetricaController.create);
router.put('/metricas/:id', MetricaController.update);
router.delete('/metricas/:id', MetricaController.remove);

module.exports = router;
