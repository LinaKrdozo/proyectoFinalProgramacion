function validarHabitacion(req, res, next) {
    const datos = req.body;
  
    // 1. Hotel: obligatorio
    if (!datos.id_hotel) {
      return res.status(400).json({ success: false, data: null, message: 'El hotel es obligatorio' });
    }
  
    // 2. Código: obligatorio, máximo 10 caracteres
    if (!datos.codigo || String(datos.codigo).trim() === '') {
      return res.status(400).json({ success: false, data: null, message: 'El código de la habitación es obligatorio' });
    }
    if (String(datos.codigo).trim().length > 10) {
      return res.status(400).json({ success: false, data: null, message: 'El código no puede tener más de 10 caracteres' });
    }
  
    // 3. Tipo: obligatorio
    if (!datos.id_tipo) {
      return res.status(400).json({ success: false, data: null, message: 'El tipo de habitación es obligatorio' });
    }
  
    // Limpiar los datos antes de seguir
    req.body.codigo = String(datos.codigo).trim();
  
    next();
  }
  
  module.exports = validarHabitacion;