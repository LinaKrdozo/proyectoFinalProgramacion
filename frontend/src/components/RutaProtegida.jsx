// components/RutaProtegida.jsx
// Solo deja ver su contenido si hay sesión (y, si se indica, si el rol está permitido).

import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function RutaProtegida({ roles, children }) {
  const { estaAutenticado, usuario } = useAuth();

  // Sin sesión → al login
  if (!estaAutenticado) {
    return <Navigate to="/login" replace />;
  }

  // Con sesión, pero sin el rol necesario → al dashboard
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default RutaProtegida;