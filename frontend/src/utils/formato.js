// utils/formato.js
// Funciones para mostrar dinero y fechas en formato colombiano.

// 3460000 → "$ 3.460.000"
export function formatoMoneda(valor) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor || 0);
  }
  
  // '2026-12-20' → "20 dic 2026"
  export function formatoFecha(fecha) {
    if (!fecha) return '';
    return new Date(fecha + 'T00:00:00').toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }