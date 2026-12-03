// components/Modal.jsx
// Ventana flotante para los formularios de crear y editar.

import { X } from 'lucide-react';

function Modal({ abierto, titulo, onCerrar, children }) {
  // Si no está abierto, no se dibuja nada
  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-marino/60 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto bg-white shadow-2xl">
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-marino/10 px-8 py-5">
          <div>
            <h2 className="text-xl font-light uppercase tracking-widest text-marino">{titulo}</h2>
            <div className="mt-2 h-px w-10 bg-dorado" />
          </div>
          <button onClick={onCerrar} className="text-marino/50 hover:text-marino" aria-label="Cerrar">
            <X size={22} />
          </button>
        </div>

        {/* Contenido: el formulario */}
        <div className="px-8 py-6">{children}</div>
      </div>
    </div>
  );
}

export default Modal;