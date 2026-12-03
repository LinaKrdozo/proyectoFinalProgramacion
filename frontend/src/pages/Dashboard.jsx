// pages/Dashboard.jsx
// Panel principal: bienvenida, resumen, hoteles, habitaciones por tipo y próximas reservas.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, BedDouble, Users, CalendarCheck, Wallet, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Carrusel from '../components/Carrusel';
import TarjetaResumen from '../components/TarjetaResumen';
import TarjetaHotel from '../components/TarjetaHotel';
import { formatoMoneda, formatoFecha } from '../utils/formato';
import { mostrarError } from '../utils/alertas';

const FOTOS = ['/img/hotel1.jpg', '/img/hotel2.jpg', '/img/hotel3.jpg'];

// Título de sección con la raya dorada, como en el resto de la app
function TituloSeccion({ titulo, enlace, textoEnlace }) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-light uppercase tracking-widest text-marino">{titulo}</h2>
        {enlace && (
          <Link to={enlace} className="flex items-center gap-1 text-xs uppercase tracking-widest text-dorado hover:underline">
            {textoEnlace} <ArrowRight size={14} />
          </Link>
        )}
      </div>
      <div className="mt-2 h-px w-12 bg-dorado" />
    </div>
  );
}

function Dashboard() {
  const { usuario } = useAuth();
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    async function cargarEstadisticas() {
      try {
        const respuesta = await api.get('/estadisticas');
        setDatos(respuesta.data.data);
      } catch (error) {
        mostrarError(error);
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

  // Para el ancho de las barras: el tipo con más habitaciones ocupa el 100%
  const maximoPorTipo = datos ? Math.max(...datos.habitacionesPorTipo.map((t) => t.total), 1) : 1;

  return (
    <div>
      {/* Bienvenida con el carrusel */}
      <div className="h-72">
        <Carrusel imagenes={FOTOS} intervalo={6000}>
          <div className="mx-auto flex h-full max-w-7xl flex-col justify-center px-6 text-white">
            <p className="text-xs uppercase tracking-[0.3em] text-dorado-claro">Panel de administración</p>
            <h1 className="mt-2 text-4xl font-light uppercase tracking-widest md:text-5xl">Hola, {usuario.usuario}</h1>
            <p className="mt-3 text-sm text-white/80 first-letter:uppercase">{hoy}</p>
          </div>
        </Carrusel>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {cargando && <p className="text-center text-sm text-marino/60">Cargando estadísticas...</p>}

        {datos && (
          <>
            {/* 1. Tarjetas de resumen */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              <TarjetaResumen icono={Building2} titulo="Hoteles" valor={datos.totalHoteles} detalle="En la cadena" />
              <TarjetaResumen icono={BedDouble} titulo="Habitaciones" valor={datos.totalHabitaciones} detalle="En todos los hoteles" />
              <TarjetaResumen icono={Users} titulo="Clientes" valor={datos.totalClientes} detalle="Particulares y agencias" />
              <TarjetaResumen icono={CalendarCheck} titulo="Reservas activas" valor={datos.reservasActivas} detalle="Hoy o próximas" />
              <TarjetaResumen icono={Wallet} titulo="Ingresos del mes" valor={formatoMoneda(datos.ingresosMes)} detalle="Reservas que inician este mes" />
            </div>

            {/* 2. Nuestros hoteles */}
            <section className="mt-14">
              <TituloSeccion titulo="Nuestros hoteles" enlace="/hoteles" textoEnlace="Ver todos" />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {datos.hoteles.map((hotel, indice) => (
                  <TarjetaHotel key={hotel.id_hotel} hotel={hotel} foto={FOTOS[indice % FOTOS.length]} />
                ))}
              </div>
            </section>

            {/* 3. Próximas reservas + habitaciones por tipo */}
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {/* Próximas reservas (2/3 del ancho) */}
              <section className="bg-white p-6 shadow-sm lg:col-span-2">
                <TituloSeccion titulo="Próximas reservas" enlace="/reservas" textoEnlace="Ver todas" />
                {datos.proximasReservas.length === 0 ? (
                  <p className="text-sm text-marino/60">No hay reservas próximas.</p>
                ) : (
                  <table className="w-full text-left text-sm">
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
              </section>

              {/* Habitaciones por tipo (1/3 del ancho) */}
              <section className="bg-white p-6 shadow-sm">
                <TituloSeccion titulo="Habitaciones por tipo" />
                <div className="space-y-4">
                  {datos.habitacionesPorTipo.map((tipo) => (
                    <div key={tipo.nombre}>
                      <div className="flex justify-between text-sm">
                        <span>{tipo.nombre}</span>
                        <span className="font-titulo text-marino/70">{tipo.total}</span>
                      </div>
                      <div className="mt-1.5 h-2 bg-arena">
                        <div
                          className="h-2 bg-dorado transition-all duration-700"
                          style={{ width: `${(tipo.total / maximoPorTipo) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;