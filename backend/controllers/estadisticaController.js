// Responde el resumen para las tarjetas del dashboard.
const estadisticaService = require('../services/estadisticaService');

// GET /api/estadisticas
async function resumen(req, res) {
  try {
    const datos = await estadisticaService.resumen();
    return res.status(200).json({ success: true, data: datos, message: 'Estadísticas obtenidas' });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return res.status(500).json({ success: false, data: null, message: 'Error del servidor' });
  }
}

module.exports = { resumen };