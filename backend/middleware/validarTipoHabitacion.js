function validarTipoHabitacion(req, res, next) {
    const datos = req.body;
  
    if (!datos.nombre || datos.nombre.trim() === '') {
      return res.status(400).json({ success: false, data: null, message: 'El nombre es obligatorio' });
    }
    if (datos.nombre.trim().length > 30) {
      return res.status(400).json({ success: false, data: null, message: 'El nombre no puede tener más de 30 caracteres' });
    }
  
    // Limpiar los datos antes de seguir
    req.body.nombre = datos.nombre.trim();
    req.body.descripcion = datos.descripcion || null;
  
    next();
  }
  
  module.exports = validarTipoHabitacion;