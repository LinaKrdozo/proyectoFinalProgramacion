const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' '); 

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({
      success: false, data: null, message: 'Acceso denegado: falta el token',
    });
  }

  try {
    // Verifica la firma con JWT_SECRET y que no haya expirado
    const datos = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: datos.id, rol: datos.rol }; 
    return next();
  } catch (error) {
    const message = error.name === 'TokenExpiredError'
      ? 'La sesión expiró, inicia sesión de nuevo'
      : 'Token inválido';
    return res.status(401).json({ success: false, data: null, message });
  }
}

module.exports = verifyToken;