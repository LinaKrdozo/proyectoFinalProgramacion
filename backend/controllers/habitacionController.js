const habitacionService = require('../services/habitacionService');

// GET /api/habitaciones          → todas
// GET /api/habitaciones?id_hotel=2 → solo las del hotel 2
async function listar(req, res) {
  try {
    const idHotel = req.query.id_hotel; // undefined si no viene en la URL
    const habitaciones = await habitacionService.listar(idHotel);
    return res.status(200).json({ success: true, data: habitaciones, message: 'Habitaciones obtenidas' });
  } catch (error) {
    console.error('Error al listar habitaciones:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// GET /api/habitaciones/:id
async function buscarPorId(req, res) {
  try {
    const id = req.params.id;
    const habitacion = await habitacionService.buscarPorId(id);

    if (!habitacion) {
      return res.status(404).json({ success: false, data: null, message: 'Habitación no encontrada' });
    }
    return res.status(200).json({ success: true, data: habitacion, message: 'Habitación obtenida' });
  } catch (error) {
    console.error('Error al buscar habitación:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// POST /api/habitaciones
async function crear(req, res) {
  try {
    const idNuevo = await habitacionService.crear(req.body);
    return res.status(201).json({ success: true, data: { id_habitacion: idNuevo }, message: 'Habitación creada' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe una habitación con ese código en este hotel' });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ success: false, data: null, message: 'El hotel o el tipo de habitación no existe' });
    }
    console.error('Error al crear habitación:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// PUT /api/habitaciones/:id
async function actualizar(req, res) {
  try {
    const id = req.params.id;
    const filasCambiadas = await habitacionService.actualizar(id, req.body);

    if (filasCambiadas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Habitación no encontrada' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Habitación actualizada' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe una habitación con ese código en este hotel' });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ success: false, data: null, message: 'El hotel o el tipo de habitación no existe' });
    }
    console.error('Error al actualizar habitación:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// DELETE /api/habitaciones/:id
async function eliminar(req, res) {
  try {
    const id = req.params.id;
    const filasBorradas = await habitacionService.eliminar(id);

    if (filasBorradas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Habitación no encontrada' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Habitación eliminada' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ success: false, data: null, message: 'No se puede eliminar: la habitación está en una o más reservas' });
    }
    console.error('Error al eliminar habitación:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };