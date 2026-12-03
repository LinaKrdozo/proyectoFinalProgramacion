const reservaModel = require('../models/reservaModel');
const clienteModel = require('../models/clienteModel');

// Crea un error con un código HTTP, para que el controlador sepa qué responder
function errorDeNegocio(mensaje, status) {
  const error = new Error(mensaje);
  error.status = status;
  return error;
}

// Reglas que se revisan al crear y al editar
async function revisarReglas(datos, idReservaExcluir) {
  // Regla 1: el cliente debe existir
  const cliente = await clienteModel.buscarPorId(datos.id_cliente);
  if (!cliente) {
    throw errorDeNegocio('El cliente no existe', 400);
  }

  // Regla 2: si el cliente es una agencia, el nombre del huésped es obligatorio
  if (cliente.tipo_cliente === 'AGENCIA' && !datos.nombre_huesped) {
    throw errorDeNegocio('Las agencias deben indicar el nombre del huésped', 400);
  }

  // Regla 3: las habitaciones no pueden estar ocupadas en esas fechas
  const ids = datos.habitaciones.map((habitacion) => habitacion.id_habitacion);
  const ocupadas = await reservaModel.habitacionesOcupadas(ids, datos.fecha_inicio, datos.fecha_fin, idReservaExcluir);

  if (ocupadas.length > 0) {
    const lista = ocupadas.map((h) => h.codigo + ' (' + h.hotel + ')').join(', ');
    throw errorDeNegocio('Habitaciones ocupadas en esas fechas: ' + lista, 409);
  }
}

// Listar todas
async function listar() {
  return await reservaModel.listar();
}

// Buscar una por id (con sus habitaciones)
async function buscarPorId(id) {
  return await reservaModel.buscarPorId(id);
}

// Crear: revisa las reglas y guarda. idUsuario viene del token.
async function crear(datos, idUsuario) {
  await revisarReglas(datos, 0); // al crear no hay reserva que excluir

  return await reservaModel.crear(
    datos.id_cliente,
    idUsuario,
    datos.nombre_huesped,
    datos.fecha_inicio,
    datos.fecha_fin,
    datos.habitaciones
  );
}

//  Actualizar: revisa las reglas (ignorando la propia reserva) y guarda
async function actualizar(id, datos) {
  await revisarReglas(datos, id);

  return await reservaModel.actualizar(
    id,
    datos.id_cliente,
    datos.nombre_huesped,
    datos.fecha_inicio,
    datos.fecha_fin,
    datos.habitaciones
  );
}

// Eliminar
async function eliminar(id) {
  return await reservaModel.eliminar(id);
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };