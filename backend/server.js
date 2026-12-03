require('dotenv').config(); 

const express = require('express');
const cors = require('cors');
require('./config/db'); // abre la conexión a MySQL
const authRoutes = require('./routes/authRoutes');
const hotelRoutes = require('./routes/hotelRoutes'); 
const categoriaRoutes = require('./routes/categoriaRoutes');
const tipoHabitacionRoutes = require('./routes/tipoHabitacionRoutes');
const clienteRoutes = require('./routes/clienteRoutes');
const habitacionRoutes = require('./routes/habitacionRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const reservaRoutes = require('./routes/reservaRoutes');
const estadisticaRoutes = require('./routes/estadisticaRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares globales
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

// Rutas
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, data: null, message: 'API funcionando' });
});
app.use('/api/auth', authRoutes);
app.use('/api/hoteles', hotelRoutes); 
app.use('/api/categorias', categoriaRoutes);
app.use('/api/tipos-habitacion', tipoHabitacionRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/habitaciones', habitacionRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/reservas', reservaRoutes);
app.use('/api/estadisticas', estadisticaRoutes);

app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});