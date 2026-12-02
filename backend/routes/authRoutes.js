const express = require('express');
const authController = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

router.post('/login', authController.login);                 
router.get('/perfil', verifyToken, authController.perfil);   

module.exports = router;