const { db } = require('../config/db');

// Hace una consulta que devuelve un solo número y lo retorna
async function contar(sql) {
  const respuesta = await db.query(sql);
  const fila = respuesta[0][0];
  return Number(fila.total) || 0;
}

async function resumen() {
  // --- Tarjetas de resumen ---
  const totalHoteles = await contar('SELECT COUNT(*) AS total FROM hotel');
  const totalHabitaciones = await contar('SELECT COUNT(*) AS total FROM habitacion');
  const totalClientes = await contar('SELECT COUNT(*) AS total FROM cliente');
  const reservasActivas = await contar('SELECT COUNT(*) AS total FROM reserva WHERE fecha_fin >= CURDATE()');
  const ingresosMes = await contar(`
    SELECT SUM(d.precio) AS total
    FROM detalle_reserva d
    JOIN reserva r ON r.id_reserva = d.id_reserva
    WHERE YEAR(r.fecha_inicio) = YEAR(CURDATE())
      AND MONTH(r.fecha_inicio) = MONTH(CURDATE())
  `);

  // --- Próximas reservas ---
  const respuestaReservas = await db.query(`
    SELECT r.id_reserva, c.nombre AS cliente, r.fecha_inicio, r.fecha_fin
    FROM reserva r
    JOIN cliente c ON c.id_cliente = r.id_cliente
    WHERE r.fecha_fin >= CURDATE()
    ORDER BY r.fecha_inicio
    LIMIT 5
  `);
  const proximasReservas = respuestaReservas[0];

  // --- NUEVO: un resumen por cada hotel ---
  const respuestaHoteles = await db.query(`
    SELECT ho.id_hotel, ho.nombre, ho.direccion, c.nombre AS categoria,
           COUNT(DISTINCT h.id_habitacion) AS habitaciones,
           COUNT(DISTINCT CASE WHEN r.fecha_fin >= CURDATE() THEN r.id_reserva END) AS reservas_activas,
           COUNT(DISTINCT CASE WHEN r.fecha_inicio <= CURDATE() AND r.fecha_fin > CURDATE()
                               THEN d.id_habitacion END) AS ocupadas_hoy,
           COALESCE(SUM(CASE WHEN r.fecha_fin >= CURDATE() THEN d.precio END), 0) AS ingresos
    FROM hotel ho
    JOIN categoria c ON c.id_categoria = ho.id_categoria
    LEFT JOIN habitacion h ON h.id_hotel = ho.id_hotel
    LEFT JOIN detalle_reserva d ON d.id_habitacion = h.id_habitacion
    LEFT JOIN reserva r ON r.id_reserva = d.id_reserva
    GROUP BY ho.id_hotel
    ORDER BY ho.id_hotel
  `);
  const hoteles = respuestaHoteles[0].map((hotel) => ({
    ...hotel,
    habitaciones: Number(hotel.habitaciones),
    reservas_activas: Number(hotel.reservas_activas),
    ocupadas_hoy: Number(hotel.ocupadas_hoy),
    ingresos: Number(hotel.ingresos),
  }));

  // --- NUEVO: cuántas habitaciones hay de cada tipo ---
  const respuestaTipos = await db.query(`
    SELECT t.nombre, COUNT(h.id_habitacion) AS total
    FROM tipo_habitacion t
    LEFT JOIN habitacion h ON h.id_tipo = t.id_tipo
    GROUP BY t.id_tipo
    ORDER BY total DESC
  `);
  const habitacionesPorTipo = respuestaTipos[0];

  return {
    totalHoteles: totalHoteles,
    totalHabitaciones: totalHabitaciones,
    totalClientes: totalClientes,
    reservasActivas: reservasActivas,
    ingresosMes: ingresosMes,
    proximasReservas: proximasReservas,
    hoteles: hoteles,
    habitacionesPorTipo: habitacionesPorTipo,
  };
}

module.exports = { resumen };