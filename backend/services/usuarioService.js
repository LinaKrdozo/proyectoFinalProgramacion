const bcrypt = require('bcrypt');
const usuarioModel = require('../models/usuarioModel');

const BCRYPT_ROUNDS = 10; // mínimo exigido por el documento

// Listar todos
async function listar() {
  return await usuarioModel.listar();
}

//  Buscar uno por id
async function buscarPorId(id) {
  return await usuarioModel.buscarPorId(id);
}

//  Crear: primero hashea la contraseña, luego guarda
async function crear(datos) {
  const passwordHash = await bcrypt.hash(datos.password, BCRYPT_ROUNDS);

  return await usuarioModel.crear(
    datos.usuario,
    passwordHash,
    datos.imagen,
    datos.rol
  );
}

//  Actualizar: cambia los datos y, SOLO si llegó una contraseña nueva, también la cambia
async function actualizar(id, datos) {
  const filasCambiadas = await usuarioModel.actualizar(
    id,
    datos.usuario,
    datos.imagen,
    datos.rol
  );

  if (filasCambiadas > 0 && datos.password) {
    const passwordHash = await bcrypt.hash(datos.password, BCRYPT_ROUNDS);
    await usuarioModel.actualizarPassword(id, passwordHash);
  }

  return filasCambiadas;
}

//  Eliminar
async function eliminar(id) {
  return await usuarioModel.eliminar(id);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };