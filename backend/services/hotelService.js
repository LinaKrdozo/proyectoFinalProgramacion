const hotelModel = require('../models/hotelModel');

// 1. Listar todos
async function listar() {
  return await hotelModel.listar();
}

// 2. Buscar uno por id
async function buscarPorId(id) {
  return await hotelModel.buscarPorId(id);
}

// 3. Crear
async function crear(datos) {
  return await hotelModel.crear(
    datos.nombre,
    datos.direccion,
    datos.telefono,
    datos.anio_construccion,
    datos.id_categoria
  );
}

// 4. Actualizar
async function actualizar(id, datos) {
  return await hotelModel.actualizar(
    id,
    datos.nombre,
    datos.direccion,
    datos.telefono,
    datos.anio_construccion,
    datos.id_categoria
  );
}

// 5. Eliminar
async function eliminar(id) {
  return await hotelModel.eliminar(id);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };