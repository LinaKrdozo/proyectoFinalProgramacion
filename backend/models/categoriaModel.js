const { db } = require('../config/db');

// 1. Listar todas las categorías
async function listar() {
  const sql = 'SELECT * FROM categoria ORDER BY id_categoria';
  const respuesta = await db.query(sql);
  const categorias = respuesta[0];
  return categorias;
}

// 2. Buscar una categoría por su id
async function buscarPorId(id) {
  const sql = 'SELECT * FROM categoria WHERE id_categoria = ?';
  const respuesta = await db.query(sql, [id]);
  const categorias = respuesta[0];
  return categorias[0];
}

// 3. Crear una categoría
async function crear(nombre, tipoIva, descripcion) {
  const sql = 'INSERT INTO categoria (nombre, tipo_iva, descripcion) VALUES (?, ?, ?)';
  const respuesta = await db.query(sql, [nombre, tipoIva, descripcion]);
  const info = respuesta[0];
  return info.insertId;
}

// 4. Actualizar una categoría
async function actualizar(id, nombre, tipoIva, descripcion) {
  const sql = 'UPDATE categoria SET nombre = ?, tipo_iva = ?, descripcion = ? WHERE id_categoria = ?';
  const respuesta = await db.query(sql, [nombre, tipoIva, descripcion, id]);
  const info = respuesta[0];
  return info.affectedRows;
}

// 5. Eliminar una categoría
async function eliminar(id) {
  const sql = 'DELETE FROM categoria WHERE id_categoria = ?';
  const respuesta = await db.query(sql, [id]);
  const info = respuesta[0];
  return info.affectedRows;
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };