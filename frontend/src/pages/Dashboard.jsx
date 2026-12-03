// pages/Dashboard.jsx — versión temporal para probar el login

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function Dashboard() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-light uppercase tracking-widest">
        Bienvenida, {usuario.usuario}
      </h1>
      <p className="text-sm uppercase tracking-widest text-dorado">Rol: {usuario.rol}</p>
      <button
        onClick={salir}
        className="bg-marino px-6 py-2 text-sm uppercase tracking-widest text-white"
      >
        Cerrar sesión
      </button>
    </div>
  );
}

export default Dashboard;