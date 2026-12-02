const clienteModel = require('../models/clienteModel');

// 1. Listar todos
async function listar() {
  return await clienteModel.listar();
}

// 2. Buscar uno por id
async function buscarPorId(id) {
  return await clienteModel.buscarPorId(id);
}

// 3. Crear
async function crear(datos) {
  return await clienteModel.crear(
    datos.tipo_cliente,
    datos.tipo_documento,
    datos.numero_documento,
    datos.nombre,
    datos.direccion,
    datos.telefono
  );
}

// 4. Actualizar
async function actualizar(id, datos) {
  return await clienteModel.actualizar(
    id,
    datos.tipo_cliente,
    datos.tipo_documento,
    datos.numero_documento,
    datos.nombre,
    datos.direccion,
    datos.telefono
  );
}

// 5. Eliminar
async function eliminar(id) {
  return await clienteModel.eliminar(id);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };