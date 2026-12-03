// pages/Dashboard.jsx
// Panel principal: franja de bienvenida, tarjetas de resumen y próximas reservas.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { Building2, BedDouble, Users, CalendarCheck, Wallet, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Carrusel from '../components/Carrusel';
import TarjetaResumen from '../components/TarjetaResumen';
import { formatoMoneda, formatoFecha } from '../utils/formato';

const FOTOS = ['/img/hotel1.jpg', '/img/hotel2.jpg', '/img/hotel3.jpg'];

function Dashboard() {
  const { usuario } = useAuth();
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al entrar a la página, se piden las estadísticas al backend (una sola vez)
  useEffect(() => {
    async function cargarEstadisticas() {
      try {
        const respuesta = await api.get('/estadisticas');
        setDatos(respuesta.data.data);
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'No se pudieron cargar las estadísticas',
          confirmButtonColor: '#1B1F4B',
        });
      } finally {
        setCargando(false);
      }
    }
    cargarEstadisticas();
  }, []);

  const hoy = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div>
      {/* Franja de bienvenida con el carrusel */}
      <div className="h-72">
        <Carrusel imagenes={FOTOS} intervalo={6000}>
          <div className="mx-auto flex h-full max-w-7xl flex-col justify-center px-6 text-white">
            <p className="text-xs uppercase tracking-[0.3em] text-dorado-claro">Panel de administración</p>
            <h1 className="mt-2 text-4xl font-light uppercase tracking-widest md:text-5xl">
              Hola, {usuario.usuario}
            </h1>
            <p className="mt-3 text-sm first-letter:uppercase text-white/80">{hoy}</p>
          </div>
        </Carrusel>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {cargando && <p className="text-center text-sm text-marino/60">Cargando estadísticas...</p>}

        {datos && (
          <>
            {/* Tarjetas de resumen */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              <TarjetaResumen icono={Building2} titulo="Hoteles" valor={datos.totalHoteles} detalle="En la cadena" />
              <TarjetaResumen icono={BedDouble} titulo="Habitaciones" valor={datos.totalHabitaciones} detalle="En todos los hoteles" />
              <TarjetaResumen icono={Users} titulo="Clientes" valor={datos.totalClientes} detalle="Particulares y agencias" />
              <TarjetaResumen icono={CalendarCheck} titulo="Reservas activas" valor={datos.reservasActivas} detalle="Hoy o próximas" />
              <TarjetaResumen icono={Wallet} titulo="Ingresos del mes" valor={formatoMoneda(datos.ingresosMes)} detalle="Reservas que inician este mes" />
            </div>

            {/* Próximas reservas */}
            <div className="mt-10 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-light uppercase tracking-widest text-marino">Próximas reservas</h2>
                <Link to="/reservas" className="flex items-center gap-1 text-xs uppercase tracking-widest text-dorado hover:underline">
                  Ver todas <ArrowRight size={14} />
                </Link>
              </div>
              <div className="mt-2 h-px w-12 bg-dorado" />

              {datos.proximasReservas.length === 0 ? (
                <p className="mt-6 text-sm text-marino/60">No hay reservas próximas.</p>
              ) : (
                <table className="mt-6 w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-marino/10 text-xs uppercase tracking-widest text-marino/50">
                      <th className="py-3 font-medium">#</th>
                      <th className="py-3 font-medium">Cliente</th>
                      <th className="py-3 font-medium">Llegada</th>
                      <th className="py-3 font-medium">Salida</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datos.proximasReservas.map((reserva) => (
                      <tr key={reserva.id_reserva} className="border-b border-marino/5 last:border-0">
                        <td className="py-3 text-marino/50">{reserva.id_reserva}</td>
                        <td className="py-3 font-medium">{reserva.cliente}</td>
                        <td className="py-3">{formatoFecha(reserva.fecha_inicio)}</td>
                        <td className="py-3">{formatoFecha(reserva.fecha_fin)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;