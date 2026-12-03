// config/db.js
// Conexión simple a MySQL con mysql2 (una sola conexión para toda la app).

const mysql = require('mysql2');

const conexion = mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true, // fechas como '2026-12-20' y no como objetos Date
  allowPublicKeyRetrieval: true, // permite la autenticación de MySQL 8 sin TLS (solo desarrollo local)
});

// Avisa en la consola si la conexión funcionó o no
conexion.connect((error) => {
  if (error) {
    console.error('No se pudo conectar a MySQL:', error.message);
    return;
  }
  console.log(`Conectado a MySQL (${process.env.DB_NAME})`);
});

// Si la conexión se cae después (ej: se apaga el contenedor), lo mostramos
conexion.on('error', (error) => {
  console.error('Error en la conexión a MySQL:', error.message);
});

// .promise() permite usar async/await en las consultas
const db = conexion.promise();

module.exports = { db };