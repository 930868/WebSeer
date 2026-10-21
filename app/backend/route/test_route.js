// Enrutador de las peticiones HTTP para vincular una petición por URL con su respectiva petición a la base de datos
// gestionada por el controlador

const express = require('express');
const controller = require('../controller/test_controller');
 
const router = express.Router();
 
router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);
 
module.exports = router;
