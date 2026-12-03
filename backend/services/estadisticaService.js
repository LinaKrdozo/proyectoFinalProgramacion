// Lógica de las estadísticas del dashboard.
const estadisticaModel = require('../models/estadisticaModel');

async function resumen() {
  return await estadisticaModel.resumen();
}

module.exports = { resumen };