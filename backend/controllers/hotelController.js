const hotelService = require('../services/hotelService');

// GET /api/hoteles
async function listar(req, res) {
  try {
    const hoteles = await hotelService.listar();
    return res.status(200).json({ success: true, data: hoteles, message: 'Hoteles obtenidos' });
  } catch (error) {
    console.error('Error al listar hoteles:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// GET /api/hoteles/:id
async function buscarPorId(req, res) {
  try {
    const id = req.params.id;
    const hotel = await hotelService.buscarPorId(id);

    if (!hotel) {
      return res.status(404).json({ success: false, data: null, message: 'Hotel no encontrado' });
    }
    return res.status(200).json({ success: true, data: hotel, message: 'Hotel obtenido' });
  } catch (error) {
    console.error('Error al buscar hotel:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// POST /api/hoteles
async function crear(req, res) {
  try {
    const idNuevo = await hotelService.crear(req.body);
    return res.status(201).json({ success: true, data: { id_hotel: idNuevo }, message: 'Hotel creado' });
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ success: false, data: null, message: 'La categoría no existe' });
    }
    console.error('Error al crear hotel:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// PUT /api/hoteles/:id
async function actualizar(req, res) {
  try {
    const id = req.params.id;
    const filasCambiadas = await hotelService.actualizar(id, req.body);

    if (filasCambiadas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Hotel no encontrado' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Hotel actualizado' });
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ success: false, data: null, message: 'La categoría no existe' });
    }
    console.error('Error al actualizar hotel:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// DELETE /api/hoteles/:id
async function eliminar(req, res) {
  try {
    const id = req.params.id;
    const filasBorradas = await hotelService.eliminar(id);

    if (filasBorradas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Hotel no encontrado' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Hotel eliminado' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ success: false, data: null, message: 'No se puede eliminar: el hotel tiene habitaciones registradas' });
    }
    console.error('Error al eliminar hotel:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };