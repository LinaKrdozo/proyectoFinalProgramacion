const express = require('express');
const clienteController = require('../controllers/clienteController');
const verifyToken = require('../middleware/verifyToken');
const validacionRol = require('../middleware/validacionRol');
const validarCliente = require('../middleware/validarCliente');

const router = express.Router();

// Cualquier usuario con sesión
router.get('/', verifyToken, clienteController.listar);
router.get('/:id', verifyToken, clienteController.buscarPorId);

// Admin y usuario (la recepción registra y corrige clientes)
router.post('/', verifyToken, validacionRol(['admin', 'usuario']), validarCliente, clienteController.crear);
router.put('/:id', verifyToken, validacionRol(['admin', 'usuario']), validarCliente, clienteController.actualizar);

// Solo admin
router.delete('/:id', verifyToken, validacionRol(['admin']), clienteController.eliminar);

module.exports = router;