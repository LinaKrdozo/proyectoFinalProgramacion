// components/TarjetaHotel.jsx
// Tarjeta de un hotel en el dashboard, al estilo de las ofertas de los sitios de hoteles.

import { Link } from 'react-router-dom';
import { MapPin, BedDouble, CalendarCheck, ArrowRight } from 'lucide-react';
import { formatoMoneda } from '../utils/formato';

function TarjetaHotel({ hotel, foto }) {
  // '3 estrellas' → 3 (si la categoría no empieza por un número, da 0)
  const estrellas = parseInt(hotel.categoria) || 0;
  const ocupacion = hotel.habitaciones > 0 ? Math.round((hotel.ocupadas_hoy / hotel.habitaciones) * 100) : 0;

  return (
    <div className="group overflow-hidden bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      {/* Foto con zoom al pasar el mouse */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={foto}
          alt={hotel.nombre}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-marino/90 via-marino/20 to-transparent" />

        {/* Etiqueta en la esquina, como el "% OFF" de las ofertas */}
        <span className="absolute left-3 top-3 bg-dorado px-2 py-1 text-[10px] font-medium uppercase tracking-widest text-white">
          {ocupacion}% ocupación hoy
        </span>

        <div className="absolute bottom-4 left-5 right-5 text-white">
          <p className="text-sm tracking-[0.3em] text-dorado-claro">
            {estrellas > 0 ? '★'.repeat(estrellas) : hotel.categoria}
          </p>
          <h3 className="mt-1 font-titulo text-xl font-light uppercase tracking-wider">{hotel.nombre}</h3>
        </div>
      </div>

      {/* Datos */}
      <div className="p-5">
        <p className="flex items-center gap-1.5 text-xs text-marino/60">
          <MapPin size={14} className="text-dorado" /> {hotel.direccion}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-marino/10 pt-4">
          <div className="flex items-center gap-2">
            <BedDouble size={18} className="text-dorado" />
            <div>
              <p className="font-titulo text-lg leading-none">{hotel.habitaciones}</p>
              <p className="text-[10px] uppercase tracking-widest text-marino/50">Habitaciones</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CalendarCheck size={18} className="text-dorado" />
            <div>
              <p className="font-titulo text-lg leading-none">{hotel.reservas_activas}</p>
              <p className="text-[10px] uppercase tracking-widest text-marino/50">Reservas activas</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-marino/10 pt-4">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-marino/50">Ingresos reservados</p>
            <p className="font-titulo text-xl font-light text-marino">{formatoMoneda(hotel.ingresos)}</p>
          </div>
          <Link
            to="/habitaciones"
            className="flex items-center gap-1 bg-marino px-3 py-2 text-[10px] uppercase tracking-widest text-white transition hover:bg-marino-claro"
          >
            Ver <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default TarjetaHotel;