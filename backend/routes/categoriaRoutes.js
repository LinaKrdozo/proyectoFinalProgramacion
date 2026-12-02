const express = require('express');
const categoriaController = require('../controllers/categoriaController');
const verifyToken = require('../middleware/verifyToken');
const validacionRol = require('../middleware/validacionRol');
const validarCategoria = require('../middleware/validarCategoria');

const router = express.Router();

// Cualquier usuario con sesión
router.get('/', verifyToken, categoriaController.listar);
router.get('/:id', verifyToken, categoriaController.buscarPorId);

// Solo admin
router.post('/', verifyToken, validacionRol(['admin']), validarCategoria, categoriaController.crear);
router.put('/:id', verifyToken, validacionRol(['admin']), validarCategoria, categoriaController.actualizar);
router.delete('/:id', verifyToken, validacionRol(['admin']), categoriaController.eliminar);

module.exports = router;