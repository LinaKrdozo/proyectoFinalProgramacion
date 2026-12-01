// server.js — Punto de entrada del backend

require('dotenv').config(); // SIEMPRE de primero: carga el .env

const express = require('express');
const cors = require('cors');
require('./config/db'); // abre la conexión a MySQL
const authRoutes = require('./routes/authRoutes'); // ← NUEVA

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares globales
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

// Rutas
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, data: null, message: 'API funcionando' });
});
app.use('/api/auth', authRoutes); // ← NUEVA

app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});