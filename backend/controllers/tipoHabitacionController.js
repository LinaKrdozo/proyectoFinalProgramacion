const tipoHabitacionService = require('../services/tipoHabitacionService');

// GET /api/tipos-habitacion
async function listar(req, res) {
  try {
    const tipos = await tipoHabitacionService.listar();
    return res.status(200).json({ success: true, data: tipos, message: 'Tipos de habitación obtenidos' });
  } catch (error) {
    console.error('Error al listar tipos de habitación:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// GET /api/tipos-habitacion/:id
async function buscarPorId(req, res) {
  try {
    const id = req.params.id;
    const tipo = await tipoHabitacionService.buscarPorId(id);

    if (!tipo) {
      return res.status(404).json({ success: false, data: null, message: 'Tipo de habitación no encontrado' });
    }
    return res.status(200).json({ success: true, data: tipo, message: 'Tipo de habitación obtenido' });
  } catch (error) {
    console.error('Error al buscar tipo de habitación:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// POST /api/tipos-habitacion
async function crear(req, res) {
  try {
    const idNuevo = await tipoHabitacionService.crear(req.body);
    return res.status(201).json({ success: true, data: { id_tipo: idNuevo }, message: 'Tipo de habitación creado' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe un tipo de habitación con ese nombre' });
    }
    console.error('Error al crear tipo de habitación:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// PUT /api/tipos-habitacion/:id
async function actualizar(req, res) {
  try {
    const id = req.params.id;
    const filasCambiadas = await tipoHabitacionService.actualizar(id, req.body);

    if (filasCambiadas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Tipo de habitación no encontrado' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Tipo de habitación actualizado' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe un tipo de habitación con ese nombre' });
    }
    console.error('Error al actualizar tipo de habitación:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// DELETE /api/tipos-habitacion/:id
async function eliminar(req, res) {
  try {
    const id = req.params.id;
    const filasBorradas = await tipoHabitacionService.eliminar(id);

    if (filasBorradas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Tipo de habitación no encontrado' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Tipo de habitación eliminado' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ success: false, data: null, message: 'No se puede eliminar: hay habitaciones de este tipo' });
    }
    console.error('Error al eliminar tipo de habitación:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };