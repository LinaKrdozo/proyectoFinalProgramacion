// components/Navbar.jsx
// Barra superior: logo, menú según el rol, usuario conectado y cerrar sesión.

import { NavLink, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

// Opciones del menú. "soloAdmin" indica las que el rol usuario no ve.
const OPCIONES = [
  { ruta: '/dashboard', texto: 'Inicio' },
  { ruta: '/reservas', texto: 'Reservas' },
  { ruta: '/clientes', texto: 'Clientes' },
  { ruta: '/hoteles', texto: 'Hoteles' },
  { ruta: '/habitaciones', texto: 'Habitaciones' },
  { ruta: '/categorias', texto: 'Categorías', soloAdmin: true },
  { ruta: '/tipos-habitacion', texto: 'Tipos', soloAdmin: true },
  { ruta: '/usuarios', texto: 'Usuarios', soloAdmin: true },
];

// Color de la etiqueta según el rol
const COLOR_ROL = {
  admin: 'bg-dorado text-white',
  usuario: 'bg-marino text-white',
  moderador: 'bg-gray-500 text-white',
};

function Navbar() {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  // Solo las opciones que este usuario puede ver
  const opcionesVisibles = OPCIONES.filter((opcion) => !opcion.soloAdmin || esAdmin);

  async function confirmarSalida() {
    const resultado = await Swal.fire({
      title: '¿Cerrar sesión?',
      text: 'Tendrás que volver a ingresar con tu usuario y contraseña.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1B1F4B',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Sí, salir',
      cancelButtonText: 'Cancelar',
    });

    if (resultado.isConfirmed) {
      cerrarSesion();
      navigate('/login');
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
        {/* Logo: dos líneas con una raya a la izquierda, como Salinger */}
        <NavLink to="/dashboard" className="border-l-2 border-marino pl-3 leading-tight">
          <span className="block font-titulo text-lg font-medium uppercase tracking-widest text-marino">
            Hoteles
          </span>
          <span className="block font-titulo text-lg font-medium uppercase tracking-widest text-marino">
            del Eje
          </span>
        </NavLink>

        {/* Menú */}
        <nav className="flex flex-1 flex-wrap justify-center gap-x-6 gap-y-2">
          {opcionesVisibles.map((opcion) => (
            <NavLink
              key={opcion.ruta}
              to={opcion.ruta}
              className={({ isActive }) =>
                `text-xs font-medium uppercase tracking-widest transition ${
                  isActive ? 'text-dorado' : 'text-marino hover:text-dorado'
                }`
              }
            >
              {opcion.texto}
            </NavLink>
          ))}
        </nav>

        {/* Usuario conectado */}
        <div className="flex items-center gap-3">
          {usuario.imagen ? (
            <img src={usuario.imagen} alt={usuario.usuario} className="h-9 w-9 rounded-full object-cover" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-marino font-titulo text-sm uppercase text-white">
              {usuario.usuario.charAt(0)}
            </div>
          )}
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-medium text-marino">{usuario.usuario}</p>
            <span className={`mt-0.5 inline-block px-2 py-0.5 text-[10px] uppercase tracking-widest ${COLOR_ROL[usuario.rol]}`}>
              {usuario.rol}
            </span>
          </div>
          <button
            onClick={confirmarSalida}
            className="ml-2 text-marino/60 transition hover:text-red-600"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;