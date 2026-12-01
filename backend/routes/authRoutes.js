// routes/authRoutes.js
// Define las URLs de autenticación. Se conectan en server.js bajo /api/auth

const express = require('express');
const authController = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

router.post('/login', authController.login);                 // pública
router.get('/perfil', verifyToken, authController.perfil);   // protegida

module.exports = router;