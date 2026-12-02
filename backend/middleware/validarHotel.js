function validarHotel(req, res, next) {
    const datos = req.body;
  
    if (!datos.nombre || datos.nombre.trim() === '') {
      return res.status(400).json({ success: false, data: null, message: 'El nombre es obligatorio' });
    }
    if (!datos.direccion || datos.direccion.trim() === '') {
      return res.status(400).json({ success: false, data: null, message: 'La dirección es obligatoria' });
    }
    if (!datos.id_categoria) {
      return res.status(400).json({ success: false, data: null, message: 'La categoría es obligatoria' });
    }
    if (datos.anio_construccion) {
      const anio = Number(datos.anio_construccion);
      const anioActual = new Date().getFullYear();
      if (anio < 1901 || anio > anioActual) {
        return res.status(400).json({ success: false, data: null, message: 'El año de construcción debe estar entre 1901 y ' + anioActual });
      }
    }
  
    // Limpiar los datos antes de seguir
    req.body.nombre = datos.nombre.trim();
    req.body.direccion = datos.direccion.trim();
    req.body.telefono = datos.telefono || null;
    req.body.anio_construccion = datos.anio_construccion || null;
  
    next(); 
  }
  
  module.exports = validarHotel;