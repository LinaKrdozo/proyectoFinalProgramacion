const habitacionModel = require('../models/habitacionModel');

// 1. Listar (todas, o solo las de un hotel si llega idHotel)
async function listar(idHotel) {
  return await habitacionModel.listar(idHotel);
}

// 2. Buscar una por id
async function buscarPorId(id) {
  return await habitacionModel.buscarPorId(id);
}

// 3. Crear
async function crear(datos) {
  return await habitacionModel.crear(
    datos.id_hotel,
    datos.codigo,
    datos.id_tipo
  );
}

// 4. Actualizar
async function actualizar(id, datos) {
  return await habitacionModel.actualizar(
    id,
    datos.id_hotel,
    datos.codigo,
    datos.id_tipo
  );
}

// 5. Eliminar
async function eliminar(id) {
  return await habitacionModel.eliminar(id);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };