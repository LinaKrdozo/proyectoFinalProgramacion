const tipoHabitacionModel = require('../models/tipoHabitacionModel');

// 1. Listar todos
async function listar() {
  return await tipoHabitacionModel.listar();
}

// 2. Buscar uno por id
async function buscarPorId(id) {
  return await tipoHabitacionModel.buscarPorId(id);
}

// 3. Crear
async function crear(datos) {
  return await tipoHabitacionModel.crear(
    datos.nombre,
    datos.descripcion
  );
}

// 4. Actualizar
async function actualizar(id, datos) {
  return await tipoHabitacionModel.actualizar(
    id,
    datos.nombre,
    datos.descripcion
  );
}

// 5. Eliminar
async function eliminar(id) {
  return await tipoHabitacionModel.eliminar(id);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };