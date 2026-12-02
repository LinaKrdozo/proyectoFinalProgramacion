const { db } = require('../config/db');

// Buscar un usuario por su nombre 
async function buscarPorUsuario(usuario) {
  const sql = 'SELECT id, usuario, password, imagen, rol FROM usuarios WHERE usuario = ?';
  const respuesta = await db.query(sql, [usuario]);
  const usuarios = respuesta[0];
  return usuarios[0]; 
}

//  Buscar un usuario por su id 
async function buscarPorId(id) {
  const sql = 'SELECT id, usuario, imagen, rol, creado_en FROM usuarios WHERE id = ?';
  const respuesta = await db.query(sql, [id]);
  const usuarios = respuesta[0];
  return usuarios[0];
}

module.exports = { buscarPorUsuario, buscarPorId };