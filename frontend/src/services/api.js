// services/api.js
// Configuración de Axios para hablar con el backend.
// Todas las peticiones de la app usan este archivo.

import axios from 'axios';

// Instancia de Axios con la dirección base del backend
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Antes de CADA petición: si hay token guardado, lo agrega al header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Después de CADA respuesta: si el backend dice 401 (token vencido o inválido),
// se borra la sesión y se manda al login
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esLogin = error.config && error.config.url.includes('/auth/login');
    if (error.response && error.response.status === 401 && !esLogin) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;