// controllers/authController.js
// Lee la petición, llama al servicio y responde con { success, data, message }.

const authService = require('../services/authService');
const usuarioModel = require('../models/usuarioModel');

// POST /api/auth/login   body: { usuario, password }
async function login(req, res) {
  try {
    const { usuario, password } = req.body;

    // 1. Validar que vengan los dos datos
    if (!usuario || !password) {
      return res.status(400).json({
        success: false, data: null, message: 'Usuario y contraseña son obligatorios',
      });
    }

    // 2. Intentar el login
    const resultado = await authService.login(usuario.trim(), password);

    // 3. Si falló, responder 401
    if (!resultado) {
      return res.status(401).json({
        success: false, data: null, message: 'Usuario o contraseña incorrectos',
      });
    }

    // 4. Si funcionó, responder con el token y el usuario
    return res.status(200).json({
      success: true, data: resultado, message: 'Inicio de sesión exitoso',
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// GET /api/auth/perfil   (protegida con verifyToken)
async function perfil(req, res) {
  try {
    // req.usuario lo puso verifyToken al revisar el token
    const usuario = await usuarioModel.buscarPorId(req.usuario.id);

    if (!usuario) {
      return res.status(404).json({ success: false, data: null, message: 'Usuario no encontrado' });
    }
    return res.status(200).json({ success: true, data: usuario, message: 'Perfil obtenido' });
  } catch (error) {
    console.error('Error en perfil:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

module.exports = { login, perfil };