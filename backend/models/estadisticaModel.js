// Consultas para las tarjetas de resumen del dashboard.
const { db } = require('../config/db');

// Hace una consulta que devuelve un solo número y lo retorna
async function contar(sql) {
  const respuesta = await db.query(sql);
  const fila = respuesta[0][0];
  return Number(fila.total) || 0;
}

async function resumen() {
  const totalHoteles = await contar('SELECT COUNT(*) AS total FROM hotel');
  const totalHabitaciones = await contar('SELECT COUNT(*) AS total FROM habitacion');
  const totalClientes = await contar('SELECT COUNT(*) AS total FROM cliente');

  // Reservas que todavía no han terminado (hoy o en el futuro)
  const reservasActivas = await contar('SELECT COUNT(*) AS total FROM reserva WHERE fecha_fin >= CURDATE()');

  // Suma de los precios de las reservas que empiezan este mes
  const ingresosMes = await contar(`
    SELECT SUM(d.precio) AS total
    FROM detalle_reserva d
    JOIN reserva r ON r.id_reserva = d.id_reserva
    WHERE YEAR(r.fecha_inicio) = YEAR(CURDATE())
      AND MONTH(r.fecha_inicio) = MONTH(CURDATE())
  `);

  // Las 5 próximas reservas, para mostrar en una tabla pequeña
  const respuesta = await db.query(`
    SELECT r.id_reserva, c.nombre AS cliente, r.fecha_inicio, r.fecha_fin
    FROM reserva r
    JOIN cliente c ON c.id_cliente = r.id_cliente
    WHERE r.fecha_fin >= CURDATE()
    ORDER BY r.fecha_inicio
    LIMIT 5
  `);
  const proximasReservas = respuesta[0];

  return {
    totalHoteles: totalHoteles,
    totalHabitaciones: totalHabitaciones,
    totalClientes: totalClientes,
    reservasActivas: reservasActivas,
    ingresosMes: ingresosMes,
    proximasReservas: proximasReservas,
  };
}

module.exports = { resumen };