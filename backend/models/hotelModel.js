const { db } = require('../config/db');

// 1. Listar todos los hoteles (con el nombre de su categoría)
async function listar() {
  const sql = 'SELECT hotel.*, categoria.nombre AS categoria FROM hotel JOIN categoria ON categoria.id_categoria = hotel.id_categoria';
  const respuesta = await db.query(sql);
  const hoteles = respuesta[0];
  return hoteles;
}

// 2. Buscar un hotel por su id
async function buscarPorId(id) {
  const sql = 'SELECT * FROM hotel WHERE id_hotel = ?';
  const respuesta = await db.query(sql, [id]);
  const hoteles = respuesta[0];
  return hoteles[0]; 
}

// 3. Crear un hotel
async function crear(nombre, direccion, telefono, anio, idCategoria) {
  const sql = 'INSERT INTO hotel (nombre, direccion, telefono, anio_construccion, id_categoria) VALUES (?, ?, ?, ?, ?)';
  const respuesta = await db.query(sql, [nombre, direccion, telefono, anio, idCategoria]);
  const info = respuesta[0];
  return info.insertId; 
}

// 4. Actualizar un hotel
async function actualizar(id, nombre, direccion, telefono, anio, idCategoria) {
  const sql = 'UPDATE hotel SET nombre = ?, direccion = ?, telefono = ?, anio_construccion = ?, id_categoria = ? WHERE id_hotel = ?';
  const respuesta = await db.query(sql, [nombre, direccion, telefono, anio, idCategoria, id]);
  const info = respuesta[0];
  return info.affectedRows; 
}

// 5. Eliminar un hotel
async function eliminar(id) {
  const sql = 'DELETE FROM hotel WHERE id_hotel = ?';
  const respuesta = await db.query(sql, [id]);
  const info = respuesta[0];
  return info.affectedRows; 
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };