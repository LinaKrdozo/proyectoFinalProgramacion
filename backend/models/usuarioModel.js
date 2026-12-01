const { db } = require('../config/db');

// 1. Busca un usuario por su nombre (trae el hash: solo se usa para el login)
async function buscarPorUsuario(usuario) {
  const [filas] = await db.query(
    'SELECT id, usuario, password, imagen, rol FROM usuarios WHERE usuario = ?',
    [usuario]
  );
  return filas[0] || null;
}

// 2. Busca un usuario por su id (SIN el hash: nunca se envía la contraseña)
async function buscarPorId(id) {
  const [filas] = await db.query(
    'SELECT id, usuario, imagen, rol, creado_en FROM usuarios WHERE id = ?',
    [id]
  );
  return filas[0] || null;
}

module.exports = { buscarPorUsuario, buscarPorId };