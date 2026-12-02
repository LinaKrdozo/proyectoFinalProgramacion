function validacionRol(rolesPermitidos) {
  return (req, res, next) => {
    const rolDelUsuario = req.usuario.rol;

    if (!rolesPermitidos.includes(rolDelUsuario)) {
      return res.status(403).json({
        success: false, data: null, message: 'No tienes permiso para realizar esta acción',
      });
    }
    return next();
  };
}

module.exports = validacionRol;