const TIPOS_CLIENTE = ['PARTICULAR', 'AGENCIA'];
const TIPOS_DOCUMENTO = ['CC', 'CE', 'NIT', 'PASAPORTE'];

function validarCliente(req, res, next) {
  const datos = req.body;

  //  Tipo de cliente: obligatorio y de la lista
  if (!datos.tipo_cliente || !TIPOS_CLIENTE.includes(datos.tipo_cliente.toUpperCase())) {
    return res.status(400).json({ success: false, data: null, message: 'El tipo de cliente debe ser PARTICULAR o AGENCIA' });
  }

  //  Tipo de documento: obligatorio y de la lista
  if (!datos.tipo_documento || !TIPOS_DOCUMENTO.includes(datos.tipo_documento.toUpperCase())) {
    return res.status(400).json({ success: false, data: null, message: 'El tipo de documento debe ser CC, CE, NIT o PASAPORTE' });
  }

  //  Número de documento: obligatorio, máximo 20 caracteres
  if (!datos.numero_documento || String(datos.numero_documento).trim() === '') {
    return res.status(400).json({ success: false, data: null, message: 'El número de documento es obligatorio' });
  }
  if (String(datos.numero_documento).trim().length > 20) {
    return res.status(400).json({ success: false, data: null, message: 'El número de documento no puede tener más de 20 caracteres' });
  }

  //  Nombre: obligatorio, máximo 100 caracteres
  if (!datos.nombre || datos.nombre.trim() === '') {
    return res.status(400).json({ success: false, data: null, message: 'El nombre es obligatorio' });
  }
  if (datos.nombre.trim().length > 100) {
    return res.status(400).json({ success: false, data: null, message: 'El nombre no puede tener más de 100 caracteres' });
  }

  // Limpiar los datos antes de seguir
  req.body.tipo_cliente = datos.tipo_cliente.toUpperCase();
  req.body.tipo_documento = datos.tipo_documento.toUpperCase();
  req.body.numero_documento = String(datos.numero_documento).trim();
  req.body.nombre = datos.nombre.trim();
  req.body.direccion = datos.direccion || null;
  req.body.telefono = datos.telefono || null;

  next();
}

module.exports = validarCliente;