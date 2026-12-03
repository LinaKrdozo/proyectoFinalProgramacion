const express = require('express');
const reservaController = require('../controllers/reservaController');
const verifyToken = require('../middleware/verifyToken');
const validacionRol = require('../middleware/validacionRol');
const validarReserva = require('../middleware/validarReserva');

const router = express.Router();

// Cualquier usuario con sesión
router.get('/', verifyToken, reservaController.listar);
router.get('/:id', verifyToken, reservaController.buscarPorId);

// Admin y usuario (la recepción registra y edita reservas)
router.post('/', verifyToken, validacionRol(['admin', 'usuario']), validarReserva, reservaController.crear);
router.put('/:id', verifyToken, validacionRol(['admin', 'usuario']), validarReserva, reservaController.actualizar);

// Solo admin
router.delete('/:id', verifyToken, validacionRol(['admin']), reservaController.eliminar);

module.exports = router;