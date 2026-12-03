// URL de estadísticas. Se conecta en server.js bajo /api/estadisticas
const express = require('express');
const estadisticaController = require('../controllers/estadisticaController');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

// Cualquier usuario con sesión (el dashboard lo ven todos)
router.get('/', verifyToken, estadisticaController.resumen);

module.exports = router;