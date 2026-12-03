// components/Paginacion.jsx
// Botones para moverse entre las páginas de una tabla.

import { ChevronLeft, ChevronRight } from 'lucide-react';

function Paginacion({ paginaActual, totalPaginas, onCambiar }) {
  // Con una sola página no hace falta mostrar nada
  if (totalPaginas <= 1) return null;

  // Lista de números de página: [1, 2, 3, ...]
  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);

  const estiloBoton = 'flex h-9 min-w-9 items-center justify-center px-2 text-sm transition';

  return (
    <div className="flex items-center justify-center gap-1">
      <button
        onClick={() => onCambiar(paginaActual - 1)}
        disabled={paginaActual === 1}
        className={`${estiloBoton} text-marino hover:bg-arena disabled:opacity-30`}
        aria-label="Página anterior"
      >
        <ChevronLeft size={18} />
      </button>

      {paginas.map((numero) => (
        <button
          key={numero}
          onClick={() => onCambiar(numero)}
          className={`${estiloBoton} ${
            numero === paginaActual ? 'bg-marino text-white' : 'text-marino hover:bg-arena'
          }`}
        >
          {numero}
        </button>
      ))}

      <button
        onClick={() => onCambiar(paginaActual + 1)}
        disabled={paginaActual === totalPaginas}
        className={`${estiloBoton} text-marino hover:bg-arena disabled:opacity-30`}
        aria-label="Página siguiente"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

export default Paginacion;