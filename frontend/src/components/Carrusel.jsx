// components/Carrusel.jsx
// Carrusel de fotos a pantalla completa, con cambio automático.
// Lo que se ponga dentro (children) aparece encima de las fotos.

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

function Carrusel({ imagenes, intervalo = 5000, children }) {
  // Índice de la foto que se está mostrando
  const [actual, setActual] = useState(0);

  // Cambia de foto sola cada "intervalo" milisegundos
  useEffect(() => {
    const temporizador = setInterval(() => {
      setActual((anterior) => (anterior + 1) % imagenes.length);
    }, intervalo);

    // Al cambiar de foto o salir de la pantalla, se borra el temporizador
    return () => clearInterval(temporizador);
  }, [actual, imagenes.length, intervalo]);

  function anterior() {
    setActual((actual - 1 + imagenes.length) % imagenes.length);
  }

  function siguiente() {
    setActual((actual + 1) % imagenes.length);
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Fotos: todas apiladas; solo la actual es visible */}
      {imagenes.map((imagen, indice) => (
        <img
          key={imagen}
          src={imagen}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            indice === actual ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      {/* Capa oscura para que el texto se lea bien sobre cualquier foto */}
      <div className="absolute inset-0 bg-marino/30" />

      {/* Contenido que va encima (el formulario de login, un saludo, etc.) */}
      <div className="relative z-10 h-full">{children}</div>

      {/* Flechas */}
      <button
        onClick={anterior}
        className="absolute left-4 top-1/2 z-20 -translate-y-1/2 text-white/80 hover:text-white"
        aria-label="Foto anterior"
      >
        <ChevronLeft size={44} strokeWidth={1} />
      </button>
      <button
        onClick={siguiente}
        className="absolute right-4 top-1/2 z-20 -translate-y-1/2 text-white/80 hover:text-white"
        aria-label="Foto siguiente"
      >
        <ChevronRight size={44} strokeWidth={1} />
      </button>

      {/* Puntos: uno por foto; el de la foto actual es dorado y más largo */}
      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {imagenes.map((imagen, indice) => (
          <button
            key={imagen}
            onClick={() => setActual(indice)}
            className={`h-1.5 rounded-full transition-all ${
              indice === actual ? 'w-8 bg-dorado' : 'w-3 bg-white/70'
            }`}
            aria-label={`Ir a la foto ${indice + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export default Carrusel;