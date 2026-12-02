const express = require('express');
const hotelController = require('../controllers/hotelController');
const verifyToken = require('../middleware/verifyToken');
const validacionRol = require('../middleware/validacionRol');
const validarHotel = require('../middleware/validarHotel'); 

const router = express.Router();

// Cualquier usuario con sesión
router.get('/', verifyToken, hotelController.listar);
router.get('/:id', verifyToken, hotelController.buscarPorId);

// Solo admin
router.post('/', verifyToken, validacionRol(['admin']), validarHotel, hotelController.crear);
router.put('/:id', verifyToken, validacionRol(['admin']), validarHotel, hotelController.actualizar);
router.delete('/:id', verifyToken, validacionRol(['admin']), hotelController.eliminar);

module.exports = router;