// context/AuthContext.jsx
// Estado global de la sesión: quién está conectado, y las funciones para entrar y salir.

import { createContext, useState } from 'react';
import * as authService from '../services/authService';

// 1. Se crea el contexto (el "almacén")
export const AuthContext = createContext(null);

// 2. El proveedor: envuelve la app y comparte la sesión con todos los componentes
export function AuthProvider({ children }) {
  // Al cargar la app, se recupera la sesión guardada (si la hay)
  const [usuario, setUsuario] = useState(authService.obtenerUsuarioGuardado());

  async function iniciarSesion(nombreUsuario, password) {
    const datos = await authService.login(nombreUsuario, password);
    setUsuario(datos);
  }

  function cerrarSesion() {
    authService.logout();
    setUsuario(null);
  }

  const valor = {
    usuario,
    estaAutenticado: usuario !== null,
    esAdmin: usuario?.rol === 'admin',
    iniciarSesion,
    cerrarSesion,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}