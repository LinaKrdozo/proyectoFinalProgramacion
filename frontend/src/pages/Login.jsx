// pages/Login.jsx
// Página de inicio de sesión: carrusel de fondo y formulario en una caja blanca.

import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { LogIn } from 'lucide-react';
import Carrusel from '../components/Carrusel';
import { useAuth } from '../hooks/useAuth';

const FOTOS = ['/img/hotel1.jpg', '/img/hotel2.jpg', '/img/hotel3.jpg'];

function Login() {
  const { estaAutenticado, iniciarSesion } = useAuth();
  const navigate = useNavigate();

  // Formulario controlado: React guarda lo que se escribe en cada campo
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  // Si ya hay sesión, va directo al dashboard
  if (estaAutenticado) {
    return <Navigate to="/dashboard" replace />;
  }

  async function manejarEnvio(evento) {
    evento.preventDefault(); // evita que la página se recargue al enviar

    // Validación en el frontend
    if (!usuario.trim() || !password) {
      Swal.fire({
        icon: 'warning',
        title: 'Faltan datos',
        text: 'Escribe tu usuario y tu contraseña.',
        confirmButtonColor: '#1B1F4B',
      });
      return;
    }

    try {
      setCargando(true);
      await iniciarSesion(usuario.trim(), password);
      navigate('/dashboard');
    } catch (error) {
      // El mensaje viene del backend, ej: "Usuario o contraseña incorrectos"
      const mensaje = error.response?.data?.message || 'No se pudo conectar con el servidor';
      Swal.fire({
        icon: 'error',
        title: 'No se pudo iniciar sesión',
        text: mensaje,
        confirmButtonColor: '#1B1F4B',
      });
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="h-screen">
      <Carrusel imagenes={FOTOS}>
        <div className="flex h-full items-center px-6 md:px-20">
          {/* Caja blanca del formulario */}
          <form onSubmit={manejarEnvio} className="w-full max-w-sm bg-white/95 p-10 shadow-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-dorado">Hoteles del Eje</p>
            <h1 className="mt-2 text-3xl font-light uppercase tracking-widest text-marino">
              Iniciar sesión
            </h1>
            <div className="mt-3 h-px w-12 bg-dorado" />

            <label className="mt-8 block text-xs font-medium uppercase tracking-widest text-marino/70">
              Usuario
            </label>
            <input
              type="text"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="mt-2 w-full border border-marino/20 bg-white px-4 py-3 text-sm outline-none focus:border-dorado"
              placeholder="Tu usuario"
              autoComplete="username"
            />

            <label className="mt-5 block text-xs font-medium uppercase tracking-widest text-marino/70">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full border border-marino/20 bg-white px-4 py-3 text-sm outline-none focus:border-dorado"
              placeholder="Tu contraseña"
              autoComplete="current-password"
            />

            <button
              type="submit"
              disabled={cargando}
              className="mt-8 flex w-full items-center justify-center gap-2 bg-marino py-3 text-sm uppercase tracking-widest text-white transition hover:bg-marino-claro disabled:opacity-60"
            >
              <LogIn size={18} />
              {cargando ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>
        </div>
      </Carrusel>
    </div>
  );
}

export default Login;