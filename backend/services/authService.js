const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const usuarioModel = require('../models/usuarioModel');

// Devuelve { token, usuario } si las credenciales son correctas, o null si no
async function login(usuario, password) {
  // Buscar el usuario en la base de datos
  const encontrado = await usuarioModel.buscarPorUsuario(usuario);
  if (!encontrado) return null;

  // Comparar la contraseña escrita con el hash guardado
  const esValida = await bcrypt.compare(password, encontrado.password);
  if (!esValida) return null;

  // Crear el token con el id y el rol
  const token = jwt.sign(
    { id: encontrado.id, rol: encontrado.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  // Quitar el hash antes de devolver los datos del usuario
  const { password: _hash, ...usuarioSinPassword } = encontrado;
  return { token, usuario: usuarioSinPassword };
}

module.exports = { login };