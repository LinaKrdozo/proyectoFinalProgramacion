// App.jsx — Rutas de la aplicación
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RutaProtegida from './components/RutaProtegida';
import Layout from './components/Layout';
import Hoteles from './pages/Hoteles';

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
        {/* Aquí iremos agregando: reservas, clientes, hoteles... */}
      </Route>

      {/* Cualquier otra dirección → al dashboard (y si no hay sesión, al login) */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;