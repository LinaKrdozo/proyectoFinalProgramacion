// services/authService.js
// Funciones de autenticación: login, logout y leer la sesión guardada.

import api from './api';

// Envía usuario y contraseña al backend. Si son correctos, guarda la sesión.
export async function login(usuario, password) {
  const respuesta = await api.post('/auth/login', { usuario, password });
  const { token, usuario: datosUsuario } = respuesta.data.data;

  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(datosUsuario));

  return datosUsuario;
}

// Cierra la sesión: borra el token y los datos del usuario
export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
}

// Devuelve el usuario guardado, o null si no hay sesión
export function obtenerUsuarioGuardado() {
  const texto = localStorage.getItem('usuario');
  return texto ? JSON.parse(texto) : null;
}
