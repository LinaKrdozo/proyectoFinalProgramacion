const clienteService = require('../services/clienteService');

// GET /api/clientes
async function listar(req, res) {
  try {
    const clientes = await clienteService.listar();
    return res.status(200).json({ success: true, data: clientes, message: 'Clientes obtenidos' });
  } catch (error) {
    console.error('Error al listar clientes:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// GET /api/clientes/:id
async function buscarPorId(req, res) {
  try {
    const id = req.params.id;
    const cliente = await clienteService.buscarPorId(id);

    if (!cliente) {
      return res.status(404).json({ success: false, data: null, message: 'Cliente no encontrado' });
    }
    return res.status(200).json({ success: true, data: cliente, message: 'Cliente obtenido' });
  } catch (error) {
    console.error('Error al buscar cliente:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// POST /api/clientes
async function crear(req, res) {
  try {
    const idNuevo = await clienteService.crear(req.body);
    return res.status(201).json({ success: true, data: { id_cliente: idNuevo }, message: 'Cliente creado' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe un cliente con ese documento' });
    }
    console.error('Error al crear cliente:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// PUT /api/clientes/:id
async function actualizar(req, res) {
  try {
    const id = req.params.id;
    const filasCambiadas = await clienteService.actualizar(id, req.body);

    if (filasCambiadas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Cliente no encontrado' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Cliente actualizado' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe un cliente con ese documento' });
    }
    console.error('Error al actualizar cliente:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// DELETE /api/clientes/:id
async function eliminar(req, res) {
  try {
    const id = req.params.id;
    const filasBorradas = await clienteService.eliminar(id);

    if (filasBorradas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Cliente no encontrado' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Cliente eliminado' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ success: false, data: null, message: 'No se puede eliminar: el cliente tiene reservas' });
    }
    console.error('Error al eliminar cliente:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };