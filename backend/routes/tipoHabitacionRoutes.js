const express = require('express');
const tipoHabitacionController = require('../controllers/tipoHabitacionController');
const verifyToken = require('../middleware/verifyToken');
const validacionRol = require('../middleware/validacionRol');
const validarTipoHabitacion = require('../middleware/validarTipoHabitacion');

const router = express.Router();

// Cualquier usuario con sesión
router.get('/', verifyToken, tipoHabitacionController.listar);
router.get('/:id', verifyToken, tipoHabitacionController.buscarPorId);

// Solo admin
router.post('/', verifyToken, validacionRol(['admin']), validarTipoHabitacion, tipoHabitacionController.crear);
router.put('/:id', verifyToken, validacionRol(['admin']), validarTipoHabitacion, tipoHabitacionController.actualizar);
router.delete('/:id', verifyToken, validacionRol(['admin']), tipoHabitacionController.eliminar);

module.exports = router;