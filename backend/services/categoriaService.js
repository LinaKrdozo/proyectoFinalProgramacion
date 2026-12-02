const categoriaModel = require('../models/categoriaModel');

// 1. Listar todas
async function listar() {
  return await categoriaModel.listar();
}

// 2. Buscar una por id
async function buscarPorId(id) {
  return await categoriaModel.buscarPorId(id);
}

// 3. Crear
async function crear(datos) {
  return await categoriaModel.crear(
    datos.nombre,
    datos.tipo_iva,
    datos.descripcion
  );
}

// 4. Actualizar
async function actualizar(id, datos) {
  return await categoriaModel.actualizar(
    id,
    datos.nombre,
    datos.tipo_iva,
    datos.descripcion
  );
}

// 5. Eliminar
async function eliminar(id) {
  return await categoriaModel.eliminar(id);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };