function validarCategoria(req, res, next) {
    const datos = req.body;
  
    if (!datos.nombre || datos.nombre.trim() === '') {
      return res.status(400).json({ success: false, data: null, message: 'El nombre es obligatorio' });
    }
    if (datos.tipo_iva === undefined || datos.tipo_iva === null || datos.tipo_iva === '') {
      return res.status(400).json({ success: false, data: null, message: 'El tipo de IVA es obligatorio' });
    }
    const iva = Number(datos.tipo_iva);
    if (isNaN(iva) || iva < 0 || iva > 100) {
      return res.status(400).json({ success: false, data: null, message: 'El IVA debe ser un número entre 0 y 100' });
    }
  
    // Limpiar los datos antes de seguir
    req.body.nombre = datos.nombre.trim();
    req.body.tipo_iva = iva;
    req.body.descripcion = datos.descripcion || null;
  
    next();
  }
  
  module.exports = validarCategoria;