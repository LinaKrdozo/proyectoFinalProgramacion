const { db } = require('../config/db');

// 1. Listar todos los clientes
async function listar() {
  const sql = 'SELECT * FROM cliente ORDER BY id_cliente';
  const respuesta = await db.query(sql);
  const clientes = respuesta[0];
  return clientes;
}

// 2. Buscar un cliente por su id
async function buscarPorId(id) {
  const sql = 'SELECT * FROM cliente WHERE id_cliente = ?';
  const respuesta = await db.query(sql, [id]);
  const clientes = respuesta[0];
  return clientes[0];
}

// 3. Crear un cliente
async function crear(tipoCliente, tipoDocumento, numeroDocumento, nombre, direccion, telefono) {
  const sql = 'INSERT INTO cliente (tipo_cliente, tipo_documento, numero_documento, nombre, direccion, telefono) VALUES (?, ?, ?, ?, ?, ?)';
  const respuesta = await db.query(sql, [tipoCliente, tipoDocumento, numeroDocumento, nombre, direccion, telefono]);
  const info = respuesta[0];
  return info.insertId;
}

// 4. Actualizar un cliente
async function actualizar(id, tipoCliente, tipoDocumento, numeroDocumento, nombre, direccion, telefono) {
  const sql = 'UPDATE cliente SET tipo_cliente = ?, tipo_documento = ?, numero_documento = ?, nombre = ?, direccion = ?, telefono = ? WHERE id_cliente = ?';
  const respuesta = await db.query(sql, [tipoCliente, tipoDocumento, numeroDocumento, nombre, direccion, telefono, id]);
  const info = respuesta[0];
  return info.affectedRows;
}

// 5. Eliminar un cliente
async function eliminar(id) {
  const sql = 'DELETE FROM cliente WHERE id_cliente = ?';
  const respuesta = await db.query(sql, [id]);
  const info = respuesta[0];
  return info.affectedRows;
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };