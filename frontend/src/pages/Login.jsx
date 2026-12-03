// pages/Login.jsx
// Portada e inicio de sesión: carrusel de fondo, marca, mensaje de bienvenida y formulario.

import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { LogIn, Eye, EyeOff, Lock, Building2, MapPin, Star } from 'lucide-react';
import Carrusel from '../components/Carrusel';
import { useAuth } from '../hooks/useAuth';
import { advertencia, mostrarError } from '../utils/alertas';

const FOTOS = ['/img/hotel1.jpg', '/img/hotel2.jpg', '/img/hotel3.jpg'];

// Datos de la cadena que se muestran bajo la frase principal
const DATOS_CADENA = [
  { icono: Building2, texto: '3 hoteles' },
  { icono: MapPin, texto: 'Pereira · Santa Rosa' },
  { icono: Star, texto: '3 a 5 estrellas' },
];

const ESTILO_CAMPO =
  'mt-2 w-full border border-marino/20 bg-white px-4 py-3 text-sm outline-none focus:border-dorado';

function Login() {
  const { estaAutenticado, iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);

  // Si ya hay sesión, va directo al dashboard
  if (estaAutenticado) {
    return <Navigate to="/dashboard" replace />;
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();

    if (!usuario.trim() || !password) {
      advertencia('Escribe tu usuario y tu contraseña.');
      return;
    }

    try {
      setCargando(true);
      await iniciarSesion(usuario.trim(), password);
      navigate('/dashboard');
    } catch (error) {
      mostrarError(error); // ej: "Usuario o contraseña incorrectos"
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="h-screen">
      <Carrusel imagenes={FOTOS}>
        <div className="mx-auto flex h-full max-w-7xl flex-col px-6 md:px-12">
          {/* Arriba: la marca, como en Salinger */}
          <header className="pt-8">
            <div className="inline-block border-l-2 border-white pl-3 leading-tight text-white">
              <span className="block font-titulo text-lg font-medium uppercase tracking-widest">Hoteles</span>
              <span className="block font-titulo text-lg font-medium uppercase tracking-widest">del Eje</span>
            </div>
          </header>

          {/* Centro: formulario a la izquierda y mensaje a la derecha */}
          <div className="flex flex-1 items-center justify-between gap-12">
            {/* Formulario */}
            <form onSubmit={manejarEnvio} className="w-full max-w-sm bg-white/95 p-10 shadow-2xl">
              <p className="text-xs uppercase tracking-[0.3em] text-dorado">Panel de administración</p>
              <h1 className="mt-2 text-3xl font-light uppercase tracking-widest text-marino">Iniciar sesión</h1>
              <div className="mt-3 h-px w-12 bg-dorado" />

              <label className="mt-8 block text-xs font-medium uppercase tracking-widest text-marino/70">Usuario</label>
              <input
                type="text"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                className={ESTILO_CAMPO}
                placeholder="Tu usuario"
                autoComplete="username"
              />

              <label className="mt-5 block text-xs font-medium uppercase tracking-widest text-marino/70">Contraseña</label>
              <div className="relative">
                <input
                  type={verPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${ESTILO_CAMPO} pr-12`}
                  placeholder="Tu contraseña"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setVerPassword(!verPassword)}
                  className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-marino/40 hover:text-marino"
                  aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {verPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="mt-8 flex w-full items-center justify-center gap-2 bg-marino py-3 text-sm uppercase tracking-widest text-white transition hover:bg-marino-claro disabled:opacity-60"
              >
                <LogIn size={18} />
                {cargando ? 'Ingresando...' : 'Ingresar'}
              </button>

              <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-marino/50">
                <Lock size={12} /> Acceso exclusivo para personal autorizado
              </p>
            </form>

            {/* Mensaje de bienvenida: solo en pantallas grandes */}
            <div className="hidden max-w-xl text-right text-white lg:block">
              <p className="text-xs uppercase tracking-[0.4em] text-dorado-claro">Bienvenido</p>
              <h2 className="mt-4 text-5xl font-light uppercase leading-tight tracking-widest">
                Descansa en el corazón del Eje Cafetero
              </h2>
              <div className="ml-auto mt-6 h-px w-16 bg-dorado" />
              <p className="mt-6 text-sm leading-relaxed text-white/80">
                Gestiona tus hoteles, habitaciones, clientes y reservas desde un solo lugar.
              </p>

              <div className="mt-8 flex justify-end gap-8">
                {DATOS_CADENA.map((dato) => (
                  <div key={dato.texto} className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/90">
                    <dato.icono size={16} className="text-dorado-claro" />
                    {dato.texto}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Abajo: pie de página */}
          <footer className="pb-8 text-[11px] uppercase tracking-widest text-white/60">
            © {new Date().getFullYear()} Hoteles del Eje · Programación II · Universidad Libre Pereira
          </footer>
        </div>
      </Carrusel>
    </div>
  );
}

export default Login;