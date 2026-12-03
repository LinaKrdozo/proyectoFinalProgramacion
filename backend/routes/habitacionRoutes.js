const express = require('express');
const habitacionController = require('../controllers/habitacionController');
const verifyToken = require('../middleware/verifyToken');
const validacionRol = require('../middleware/validacionRol');
const validarHabitacion = require('../middleware/validarHabitacion');

const router = express.Router();

// Cualquier usuario con sesión
router.get('/', verifyToken, habitacionController.listar);       // acepta ?id_hotel=
router.get('/:id', verifyToken, habitacionController.buscarPorId);

// Solo admin
router.post('/', verifyToken, validacionRol(['admin']), validarHabitacion, habitacionController.crear);
router.put('/:id', verifyToken, validacionRol(['admin']), validarHabitacion, habitacionController.actualizar);
router.delete('/:id', verifyToken, validacionRol(['admin']), habitacionController.eliminar);

module.exports = router;