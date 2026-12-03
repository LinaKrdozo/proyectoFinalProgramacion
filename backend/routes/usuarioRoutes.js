const express = require('express');
const usuarioController = require('../controllers/usuarioController');
const verifyToken = require('../middleware/verifyToken');
const validacionRol = require('../middleware/validacionRol');
const validarUsuario = require('../middleware/validarUsuario');

const router = express.Router();

// Estos dos middlewares se aplican a TODAS las rutas de este archivo
router.use(verifyToken, validacionRol(['admin']));

router.get('/', usuarioController.listar);
router.get('/:id', usuarioController.buscarPorId);
router.post('/', validarUsuario, usuarioController.crear);
router.put('/:id', validarUsuario, usuarioController.actualizar);
router.delete('/:id', usuarioController.eliminar);

module.exports = router;