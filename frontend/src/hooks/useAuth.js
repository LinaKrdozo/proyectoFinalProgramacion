// hooks/useAuth.js
// Hook propio para leer la sesión desde cualquier componente.

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function useAuth() {
  return useContext(AuthContext);
}