const { db } = require('../config/db');

// la reserva con el nombre del cliente, quién la registró,
// cuántas habitaciones tiene y el total (suma de los precios)
const SELECT_RESERVAS = `
  SELECT r.id_reserva, r.id_cliente, c.nombre AS cliente, c.tipo_cliente,
         r.nombre_huesped, r.fecha_inicio, r.fecha_fin,
         r.id_usuario, u.usuario AS registrado_por,
         COUNT(d.id_detalle) AS num_habitaciones,
         SUM(d.precio) AS total
  FROM reserva r
  JOIN cliente c ON c.id_cliente = r.id_cliente
  JOIN usuarios u ON u.id = r.id_usuario
  LEFT JOIN detalle_reserva d ON d.id_reserva = r.id_reserva
`;

//  Listar todas las reservas
async function listar() {
  const sql = SELECT_RESERVAS + ' GROUP BY r.id_reserva ORDER BY r.fecha_inicio DESC';
  const respuesta = await db.query(sql);
  const reservas = respuesta[0];
  return reservas;
}

//  Buscar una reserva por su id, CON la lista de sus habitaciones
async function buscarPorId(id) {
  // La reserva
  const sqlReserva = SELECT_RESERVAS + ' WHERE r.id_reserva = ? GROUP BY r.id_reserva';
  const respuestaReserva = await db.query(sqlReserva, [id]);
  const reserva = respuestaReserva[0][0];

  if (!reserva) {
    return undefined; // no existe
  }

  //  Sus habitaciones
  const sqlDetalles = `
    SELECT d.id_detalle, d.id_habitacion, h.codigo, h.id_hotel, ho.nombre AS hotel,
           t.nombre AS tipo, d.precio
    FROM detalle_reserva d
    JOIN habitacion h ON h.id_habitacion = d.id_habitacion
    JOIN hotel ho ON ho.id_hotel = h.id_hotel
    JOIN tipo_habitacion t ON t.id_tipo = h.id_tipo
    WHERE d.id_reserva = ?
  `;
  const respuestaDetalles = await db.query(sqlDetalles, [id]);

  //  Se agrega la lista de habitaciones dentro de la reserva
  reserva.habitaciones = respuestaDetalles[0];
  return reserva;
}

// Crear una reserva con sus habitaciones (en una transacción)
async function crear(idCliente, idUsuario, nombreHuesped, fechaInicio, fechaFin, habitaciones) {
    try {
      await db.beginTransaction(); // desde aquí, nada queda guardado hasta el commit
  
      // 3a. Guardar la reserva
      const sqlReserva = 'INSERT INTO reserva (id_cliente, id_usuario, nombre_huesped, fecha_inicio, fecha_fin) VALUES (?, ?, ?, ?, ?)';
      const respuesta = await db.query(sqlReserva, [idCliente, idUsuario, nombreHuesped, fechaInicio, fechaFin]);
      const idReserva = respuesta[0].insertId;
  
      // 3b. Guardar cada habitación en detalle_reserva
      const sqlDetalle = 'INSERT INTO detalle_reserva (id_reserva, id_habitacion, precio) VALUES (?, ?, ?)';
      for (const habitacion of habitaciones) {
        await db.query(sqlDetalle, [idReserva, habitacion.id_habitacion, habitacion.precio]);
      }
  
      await db.commit(); // todo salió bien: se guarda TODO
      return idReserva;
    } catch (error) {
      await db.rollback(); // algo falló: se deshace TODO
      throw error;         // se pasa el error al controlador
    }
  }
  
  //  Actualizar una reserva y reemplazar sus habitaciones (en una transacción)
  async function actualizar(id, idCliente, nombreHuesped, fechaInicio, fechaFin, habitaciones) {
    try {
      await db.beginTransaction();
  
      //  Actualizar los datos de la reserva
      const sqlReserva = 'UPDATE reserva SET id_cliente = ?, nombre_huesped = ?, fecha_inicio = ?, fecha_fin = ? WHERE id_reserva = ?';
      const respuesta = await db.query(sqlReserva, [idCliente, nombreHuesped, fechaInicio, fechaFin, id]);
  
      if (respuesta[0].affectedRows === 0) {
        await db.rollback(); // la reserva no existe: no hay nada que hacer
        return 0;
      }
  
      // Borrar las habitaciones viejas y guardar las nuevas
      await db.query('DELETE FROM detalle_reserva WHERE id_reserva = ?', [id]);
  
      const sqlDetalle = 'INSERT INTO detalle_reserva (id_reserva, id_habitacion, precio) VALUES (?, ?, ?)';
      for (const habitacion of habitaciones) {
        await db.query(sqlDetalle, [id, habitacion.id_habitacion, habitacion.precio]);
      }
  
      await db.commit();
      return 1;
    } catch (error) {
      await db.rollback();
      throw error;
    }
  }
  
  // Eliminar una reserva (sus detalles se borran solos por el ON DELETE CASCADE)
  async function eliminar(id) {
    const sql = 'DELETE FROM reserva WHERE id_reserva = ?';
    const respuesta = await db.query(sql, [id]);
    const info = respuesta[0];
    return info.affectedRows;
  }
  
  //  Revisar qué habitaciones ya están reservadas en esas fechas
  //    idReservaExcluir: al editar, se ignora la propia reserva (al crear se pasa 0)
  async function habitacionesOcupadas(idsHabitaciones, fechaInicio, fechaFin, idReservaExcluir) {
    const sql = `
      SELECT DISTINCT h.codigo, ho.nombre AS hotel
      FROM detalle_reserva d
      JOIN reserva r ON r.id_reserva = d.id_reserva
      JOIN habitacion h ON h.id_habitacion = d.id_habitacion
      JOIN hotel ho ON ho.id_hotel = h.id_hotel
      WHERE d.id_habitacion IN (?)
        AND r.fecha_inicio < ?
        AND r.fecha_fin > ?
        AND r.id_reserva <> ?
    `;
    const respuesta = await db.query(sql, [idsHabitaciones, fechaFin, fechaInicio, idReservaExcluir]);
    return respuesta[0];
  }
  
  module.exports = { listar, buscarPorId, crear, actualizar, eliminar, habitacionesOcupadas };