const usuarioService = require('../services/usuarioService');

// GET /api/usuarios
async function listar(req, res) {
  try {
    const usuarios = await usuarioService.listar();
    return res.status(200).json({ success: true, data: usuarios, message: 'Usuarios obtenidos' });
  } catch (error) {
    console.error('Error al listar usuarios:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// GET /api/usuarios/:id
async function buscarPorId(req, res) {
  try {
    const id = req.params.id;
    const usuario = await usuarioService.buscarPorId(id);

    if (!usuario) {
      return res.status(404).json({ success: false, data: null, message: 'Usuario no encontrado' });
    }
    return res.status(200).json({ success: true, data: usuario, message: 'Usuario obtenido' });
  } catch (error) {
    console.error('Error al buscar usuario:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// POST /api/usuarios
async function crear(req, res) {
  try {
    const idNuevo = await usuarioService.crear(req.body);
    return res.status(201).json({ success: true, data: { id: idNuevo }, message: 'Usuario creado' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe un usuario con ese nombre' });
    }
    console.error('Error al crear usuario:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// PUT /api/usuarios/:id
async function actualizar(req, res) {
  try {
    const id = req.params.id;
    const filasCambiadas = await usuarioService.actualizar(id, req.body);

    if (filasCambiadas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Usuario no encontrado' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Usuario actualizado' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, data: null, message: 'Ya existe un usuario con ese nombre' });
    }
    console.error('Error al actualizar usuario:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

// DELETE /api/usuarios/:id
async function eliminar(req, res) {
  try {
    const id = Number(req.params.id);

    // Regla: nadie puede eliminar su propio usuario
    if (id === req.usuario.id) {
      return res.status(400).json({ success: false, data: null, message: 'No puedes eliminar tu propio usuario' });
    }

    const filasBorradas = await usuarioService.eliminar(id);

    if (filasBorradas === 0) {
      return res.status(404).json({ success: false, data: null, message: 'Usuario no encontrado' });
    }
    return res.status(200).json({ success: true, data: null, message: 'Usuario eliminado' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ success: false, data: null, message: 'No se puede eliminar: el usuario tiene reservas registradas' });
    }
    console.error('Error al eliminar usuario:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };