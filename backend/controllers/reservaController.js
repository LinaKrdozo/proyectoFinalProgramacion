const reservaService = require('../services/reservaService');

// Responde los errores que pueden pasar al crear o editar una reserva
function responderError(res, error, accion) {
  // Errores del negocio (los que lanza el servicio con errorDeNegocio)
  if (error.status) {
    return res.status(error.status).json({ success: false, data: null, message: error.message });
  }
  // Una habitación que no existe (la FK de detalle_reserva)
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ success: false, data: null, message: 'Alguna de las habitaciones no existe' });
  }
  console.error('Error al ' + accion + ' reserva:', error);
  return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
}

// GET /api/reservas
async function listar(req, res) {
  try {
    const reservas = await reservaService.listar();
    return res.status(200).json({ success: true, data: reservas, message: 'Reservas obtenidas' });
  } catch (error) {
    console.error('Error al listar reservas:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// GET /api/reservas/:id
async function buscarPorId(req, res) {
  try {
    const id = req.params.id;
    const reserva = await reservaService.buscarPorId(id);

    if (!reserva) {
      return res.status(404).json({ success: false, data: null, message: 'Reserva no encontrada' });
    }
    return res.status(200).json({ success: true, data: reserva, message: 'Reserva obtenida' });
  } catch (error) {
    console.error('Error al buscar reserva:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// POST /api/reservas
async function crear(req, res) {
  try {
    const idUsuario = req.usuario.id; // quién está conectado (lo puso verifyToken)
    const idNuevo = await reservaService.crear(req.body, idUsuario);
    return res.status(201).json({ success: true, data: { id_reserva: idNuevo }, message: 'Reserva creada' });
  } catch (error) {
    return responderError(res, error, 'crear');
  }
}

// PUT /api/reservas/:id
async function actualizar(req, res) {
  try {
    const id = Number(req.params.id);
    const filasCambiadas = await reservaService.actualizar(id, req.body);

    if (filasCambiadas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Reserva no encontrada' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Reserva actualizada' });
  } catch (error) {
    return responderError(res, error, 'actualizar');
  }
}

// DELETE /api/reservas/:id
async function eliminar(req, res) {
  try {
    const id = req.params.id;
    const filasBorradas = await reservaService.eliminar(id);

    if (filasBorradas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Reserva no encontrada' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Reserva eliminada' });
  } catch (error) {
    console.error('Error al eliminar reserva:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };