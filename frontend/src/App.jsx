// App.jsx — Rutas de la aplicación
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RutaProtegida from './components/RutaProtegida';
import Layout from './components/Layout';
import Hoteles from './pages/Hoteles';
import Categorias from './pages/Categorias';
import TiposHabitacion from './pages/TiposHabitacion';
import Clientes from './pages/Clientes';
import Habitaciones from './pages/Habitaciones';
import Usuarios from './pages/Usuarios';
import Reservas from './pages/Reservas';

function App() {
  return (
    <Routes>
      {/* Pública */}
      <Route path="/login" element={<Login />} />

      {/* Protegidas: todas usan el Layout (la barra arriba) */}
      <Route
        element={
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/hoteles" element={<Hoteles />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/habitaciones" element={<Habitaciones />} />
        <Route path="/reservas" element={<Reservas />} />

        {/* Solo admin */}
        <Route path="/categorias" element={<RutaProtegida roles={['admin']}><Categorias /></RutaProtegida>} />
        <Route path="/tipos-habitacion" element={<RutaProtegida roles={['admin']}><TiposHabitacion /></RutaProtegida>} />
        <Route path="/usuarios" element={<RutaProtegida roles={['admin']}><Usuarios /></RutaProtegida>} />
      </Route>

      {/* Cualquier otra dirección → al dashboard (y si no hay sesión, al login) */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;