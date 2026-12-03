// components/TarjetaResumen.jsx
// Tarjeta del dashboard con un ícono, un título y un número grande.

function TarjetaResumen({ icono: Icono, titulo, valor, detalle }) {
    return (
      <div className="bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-widest text-marino/60">{titulo}</p>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-arena text-dorado">
            <Icono size={20} />
          </div>
        </div>
        <p className="mt-4 font-titulo text-3xl font-light text-marino">{valor}</p>
        {detalle && <p className="mt-1 text-xs text-marino/50">{detalle}</p>}
      </div>
    );
  }
  
  export default TarjetaResumen;