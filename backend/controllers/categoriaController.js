const categoriaService = require('../services/categoriaService');

// GET /api/categorias
async function listar(req, res) {
  try {
    const categorias = await categoriaService.listar();
    return res.status(200).json({ success: true, data: categorias, message: 'Categorías obtenidas' });
  } catch (error) {
    console.error('Error al listar categorías:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// GET /api/categorias/:id
async function buscarPorId(req, res) {
  try {
    const id = req.params.id;
    const categoria = await categoriaService.buscarPorId(id);

    if (!categoria) {
      return res.status(404).json({ success: false, data: null, message: 'Categoría no encontrada' });
    }
    return res.status(200).json({ success: true, data: categoria, message: 'Categoría obtenida' });
  } catch (error) {
    console.error('Error al buscar categoría:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// POST /api/categorias
async function crear(req, res) {
  try {
    const idNuevo = await categoriaService.crear(req.body);
    return res.status(201).json({ success: true, data: { id_categoria: idNuevo }, message: 'Categoría creada' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe una categoría con ese nombre' });
    }
    console.error('Error al crear categoría:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// PUT /api/categorias/:id
async function actualizar(req, res) {
  try {
    const id = req.params.id;
    const filasCambiadas = await categoriaService.actualizar(id, req.body);

    if (filasCambiadas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Categoría no encontrada' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Categoría actualizada' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe una categoría con ese nombre' });
    }
    console.error('Error al actualizar categoría:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// DELETE /api/categorias/:id
async function eliminar(req, res) {
  try {
    const id = req.params.id;
    const filasBorradas = await categoriaService.eliminar(id);

    if (filasBorradas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Categoría no encontrada' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Categoría eliminada' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ success: false, data: null, message: 'No se puede eliminar: hay hoteles con esta categoría' });
    }
    console.error('Error al eliminar categoría:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };