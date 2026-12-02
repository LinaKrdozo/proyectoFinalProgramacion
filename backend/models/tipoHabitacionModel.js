const { db } = require('../config/db');

// 1. Listar todos los tipos
async function listar() {
  const sql = 'SELECT * FROM tipo_habitacion ORDER BY id_tipo';
  const respuesta = await db.query(sql);
  const tipos = respuesta[0];
  return tipos;
}

// 2. Buscar un tipo por su id
async function buscarPorId(id) {
  const sql = 'SELECT * FROM tipo_habitacion WHERE id_tipo = ?';
  const respuesta = await db.query(sql, [id]);
  const tipos = respuesta[0];
  return tipos[0];
}

// 3. Crear un tipo
async function crear(nombre, descripcion) {
  const sql = 'INSERT INTO tipo_habitacion (nombre, descripcion) VALUES (?, ?)';
  const respuesta = await db.query(sql, [nombre, descripcion]);
  const info = respuesta[0];
  return info.insertId;
}

// 4. Actualizar un tipo
async function actualizar(id, nombre, descripcion) {
  const sql = 'UPDATE tipo_habitacion SET nombre = ?, descripcion = ? WHERE id_tipo = ?';
  const respuesta = await db.query(sql, [nombre, descripcion, id]);
  const info = respuesta[0];
  return info.affectedRows;
}

// 5. Eliminar un tipo
async function eliminar(id) {
  const sql = 'DELETE FROM tipo_habitacion WHERE id_tipo = ?';
  const respuesta = await db.query(sql, [id]);
  const info = respuesta[0];
  return info.affectedRows;
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };