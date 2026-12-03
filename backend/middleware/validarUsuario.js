const ROLES = ['admin', 'usuario', 'moderador'];

function validarUsuario(req, res, next) {
  const datos = req.body;
  const esCreacion = req.method === 'POST'; // true al crear, false al editar (PUT)

  //  Nombre de usuario: obligatorio, sin espacios, máximo 50 caracteres
  if (!datos.usuario || datos.usuario.trim() === '') {
    return res.status(400).json({ success: false, data: null, message: 'El nombre de usuario es obligatorio' });
  }
  if (datos.usuario.trim().includes(' ')) {
    return res.status(400).json({ success: false, data: null, message: 'El nombre de usuario no puede tener espacios' });
  }
  if (datos.usuario.trim().length > 50) {
    return res.status(400).json({ success: false, data: null, message: 'El nombre de usuario no puede tener más de 50 caracteres' });
  }

  //  Contraseña: obligatoria al crear, opcional al editar
  if (esCreacion && !datos.password) {
    return res.status(400).json({ success: false, data: null, message: 'La contraseña es obligatoria' });
  }
  if (datos.password && datos.password.length < 6) {
    return res.status(400).json({ success: false, data: null, message: 'La contraseña debe tener mínimo 6 caracteres' });
  }

  //  Rol: si no viene, queda como 'usuario'; si viene, debe ser de la lista
  if (datos.rol && !ROLES.includes(datos.rol)) {
    return res.status(400).json({ success: false, data: null, message: 'El rol debe ser admin, usuario o moderador' });
  }

  // Limpiar los datos antes de seguir
  req.body.usuario = datos.usuario.trim();
  req.body.rol = datos.rol || 'usuario';
  req.body.imagen = datos.imagen || null;
  req.body.password = datos.password || null;

  next();
}

module.exports = validarUsuario;