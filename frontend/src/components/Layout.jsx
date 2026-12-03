// components/Layout.jsx
// Estructura común de las pantallas internas: la barra arriba y el contenido debajo.

import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

function Layout() {
  return (
    <div className="min-h-screen bg-arena">
      <Navbar />
      <main>
        {/* Aquí React Router pone la página actual (dashboard, reservas, etc.) */}
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;