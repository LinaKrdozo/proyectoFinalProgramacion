const { db } = require('../config/db');

//  Buscar por nombre de usuario (trae el hash: solo se usa en el login)
async function buscarPorUsuario(usuario) {
  const sql = 'SELECT id, usuario, password, imagen, rol FROM usuarios WHERE usuario = ?';
  const respuesta = await db.query(sql, [usuario]);
  const usuarios = respuesta[0];
  return usuarios[0];
}

//  Buscar por id (SIN el hash)
async function buscarPorId(id) {
  const sql = 'SELECT id, usuario, imagen, rol, creado_en FROM usuarios WHERE id = ?';
  const respuesta = await db.query(sql, [id]);
  const usuarios = respuesta[0];
  return usuarios[0];
}

//  Listar todos (SIN el hash)
async function listar() {
  const sql = 'SELECT id, usuario, imagen, rol, creado_en FROM usuarios ORDER BY id';
  const respuesta = await db.query(sql);
  const usuarios = respuesta[0];
  return usuarios;
}

//  Crear un usuario (la contraseña ya llega hasheada desde el servicio)
async function crear(usuario, passwordHash, imagen, rol) {
  const sql = 'INSERT INTO usuarios (usuario, password, imagen, rol) VALUES (?, ?, ?, ?)';
  const respuesta = await db.query(sql, [usuario, passwordHash, imagen, rol]);
  const info = respuesta[0];
  return info.insertId;
}

//  Actualizar los datos (sin tocar la contraseña)
async function actualizar(id, usuario, imagen, rol) {
  const sql = 'UPDATE usuarios SET usuario = ?, imagen = ?, rol = ? WHERE id = ?';
  const respuesta = await db.query(sql, [usuario, imagen, rol, id]);
  const info = respuesta[0];
  return info.affectedRows;
}

// Cambiar solo la contraseña (ya llega hasheada)
async function actualizarPassword(id, passwordHash) {
  const sql = 'UPDATE usuarios SET password = ? WHERE id = ?';
  const respuesta = await db.query(sql, [passwordHash, id]);
  const info = respuesta[0];
  return info.affectedRows;
}

// Eliminar un usuario
async function eliminar(id) {
  const sql = 'DELETE FROM usuarios WHERE id = ?';
  const respuesta = await db.query(sql, [id]);
  const info = respuesta[0];
  return info.affectedRows;
}

module.exports = { buscarPorUsuario, buscarPorId, listar, crear, actualizar, actualizarPassword, eliminar };