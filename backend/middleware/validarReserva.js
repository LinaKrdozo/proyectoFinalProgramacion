// Revisa que un texto tenga formato de fecha AAAA-MM-DD y sea una fecha real
function esFechaValida(texto) {
    const formato = /^\d{4}-\d{2}-\d{2}$/;
    if (!formato.test(texto)) {
      return false;
    }
    const fecha = new Date(texto);
    return !isNaN(fecha.getTime());
  }
  
  function validarReserva(req, res, next) {
    const datos = req.body;
  
    //  Cliente: obligatorio
    if (!datos.id_cliente) {
      return res.status(400).json({ success: false, data: null, message: 'El cliente es obligatorio' });
    }
  
    //  Fechas: obligatorias, con formato válido, y la salida después de la llegada
    if (!esFechaValida(datos.fecha_inicio) || !esFechaValida(datos.fecha_fin)) {
      return res.status(400).json({ success: false, data: null, message: 'Las fechas son obligatorias y deben tener el formato AAAA-MM-DD' });
    }
    if (new Date(datos.fecha_fin) <= new Date(datos.fecha_inicio)) {
      return res.status(400).json({ success: false, data: null, message: 'La fecha de fin debe ser posterior a la fecha de inicio' });
    }
  
    //  Habitaciones: debe ser una lista con al menos una
    if (!Array.isArray(datos.habitaciones) || datos.habitaciones.length === 0) {
      return res.status(400).json({ success: false, data: null, message: 'La reserva debe incluir al menos una habitación' });
    }
  
    //  Cada habitación: con id y con precio válido
    for (const habitacion of datos.habitaciones) {
      if (!habitacion.id_habitacion) {
        return res.status(400).json({ success: false, data: null, message: 'Cada habitación debe tener su id_habitacion' });
      }
      const precio = Number(habitacion.precio);
      if (habitacion.precio === undefined || habitacion.precio === '' || isNaN(precio) || precio < 0) {
        return res.status(400).json({ success: false, data: null, message: 'Cada habitación debe tener un precio válido (0 o más)' });
      }
    }
  
    //  No repetir la misma habitación en la misma reserva
    const ids = datos.habitaciones.map((habitacion) => Number(habitacion.id_habitacion));
    const idsSinRepetir = new Set(ids);
    if (idsSinRepetir.size !== ids.length) {
      return res.status(400).json({ success: false, data: null, message: 'No se puede incluir la misma habitación dos veces' });
    }
  
    //  Huésped: opcional, máximo 100 caracteres
    if (datos.nombre_huesped && datos.nombre_huesped.trim().length > 100) {
      return res.status(400).json({ success: false, data: null, message: 'El nombre del huésped no puede tener más de 100 caracteres' });
    }
  
    // Limpiar los datos antes de seguir
    req.body.nombre_huesped = datos.nombre_huesped ? datos.nombre_huesped.trim() : null;
    req.body.habitaciones = datos.habitaciones.map((habitacion) => ({
      id_habitacion: Number(habitacion.id_habitacion),
      precio: Number(habitacion.precio),
    }));
  
    next();
  }
  
  module.exports = validarReserva;