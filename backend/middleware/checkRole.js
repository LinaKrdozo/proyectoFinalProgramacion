// middleware/checkRole.js
// Control de acceso por rol. Se usa DESPUÉS de verifyToken.

function checkRole(...rolesPermitidos) {
    return (req, res, next) => {
      if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
        return res.status(403).json({
          success: false, data: null, message: 'No tienes permiso para realizar esta acción',
        });
      }
      return next();
    };
  }
  
  module.exports = checkRole;