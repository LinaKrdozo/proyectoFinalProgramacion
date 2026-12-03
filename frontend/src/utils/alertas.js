// utils/alertas.js
// Ventanas de SweetAlert2 que usan todas las pantallas, con los colores del diseño.

import Swal from 'sweetalert2';

const AZUL = '#1B1F4B';
const GRIS = '#9ca3af';
const ROJO = '#d33';

// Pregunta antes de una acción. Devuelve true si la persona confirma.
export async function confirmar({ titulo, texto, textoBoton = 'Sí, guardar', peligro = false }) {
  const resultado = await Swal.fire({
    title: titulo,
    text: texto,
    icon: peligro ? 'warning' : 'question',
    showCancelButton: true,
    confirmButtonColor: peligro ? ROJO : AZUL,
    cancelButtonColor: peligro ? AZUL : GRIS,
    confirmButtonText: textoBoton,
    cancelButtonText: 'Cancelar',
  });
  return resultado.isConfirmed;
}

// Aviso de que algo salió bien (se cierra solo)
export function exito(titulo) {
  Swal.fire({ icon: 'success', title: titulo, showConfirmButton: false, timer: 1600 });
}

// Aviso de que faltan datos o algo está mal en el formulario
export function advertencia(texto) {
  Swal.fire({ icon: 'warning', title: 'Revisa los datos', text: texto, confirmButtonColor: AZUL });
}

// Muestra el mensaje de error que manda el backend (ej: "Ya existe una categoría con ese nombre")
export function mostrarError(error) {
  const mensaje = error.response?.data?.message || 'No se pudo conectar con el servidor';
  Swal.fire({ icon: 'error', title: 'No se pudo completar', text: mensaje, confirmButtonColor: AZUL });
}