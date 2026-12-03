const { db } = require('../config/db');

// Parte común del SELECT: trae la habitación con el nombre de su hotel y de su tipo
const SELECT_HABITACIONES = `
  SELECT habitacion.id_habitacion, habitacion.codigo,
         habitacion.id_hotel, hotel.nombre AS hotel,
         habitacion.id_tipo, tipo_habitacion.nombre AS tipo
  FROM habitacion
  JOIN hotel ON hotel.id_hotel = habitacion.id_hotel
  JOIN tipo_habitacion ON tipo_habitacion.id_tipo = habitacion.id_tipo
`;

// 1. Listar habitaciones. Si llega idHotel, solo las de ese hotel.
async function listar(idHotel) {
  let respuesta;

  if (idHotel) {
    const sql = SELECT_HABITACIONES + ' WHERE habitacion.id_hotel = ? ORDER BY habitacion.codigo';
    respuesta = await db.query(sql, [idHotel]);
  } else {
    const sql = SELECT_HABITACIONES + ' ORDER BY habitacion.id_hotel, habitacion.codigo';
    respuesta = await db.query(sql);
  }

  const habitaciones = respuesta[0];
  return habitaciones;
}

// 2. Buscar una habitación por su id
async function buscarPorId(id) {
  const sql = SELECT_HABITACIONES + ' WHERE habitacion.id_habitacion = ?';
  const respuesta = await db.query(sql, [id]);
  const habitaciones = respuesta[0];
  return habitaciones[0];
}

// 3. Crear una habitación
async function crear(idHotel, codigo, idTipo) {
  const sql = 'INSERT INTO habitacion (id_hotel, codigo, id_tipo) VALUES (?, ?, ?)';
  const respuesta = await db.query(sql, [idHotel, codigo, idTipo]);
  const info = respuesta[0];
  return info.insertId;
}

// 4. Actualizar una habitación
async function actualizar(id, idHotel, codigo, idTipo) {
  const sql = 'UPDATE habitacion SET id_hotel = ?, codigo = ?, id_tipo = ? WHERE id_habitacion = ?';
  const respuesta = await db.query(sql, [idHotel, codigo, idTipo, id]);
  const info = respuesta[0];
  return info.affectedRows;
}

// 5. Eliminar una habitación
async function eliminar(id) {
  const sql = 'DELETE FROM habitacion WHERE id_habitacion = ?';
  const respuesta = await db.query(sql, [id]);
  const info = respuesta[0];
  return info.affectedRows;
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };