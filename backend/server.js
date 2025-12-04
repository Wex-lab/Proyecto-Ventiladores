const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const connectDB = require('./config/database');
const authRoutes = require('./routes/auth');
const usuarioRoutes = require('./routes/usuarios');
const ventiladorRoutes = require('./routes/ventiladores');
const mantenimientoRoutes = require('./routes/mantenimientos');
const proveedorRoutes = require('./routes/proveedores');

const app = express();

// Conectar a la base de datos
connectDB();

// Middleware de seguridad
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rutas públicas
app.use('/api/auth', authRoutes);

// Rutas protegidas
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/ventiladores', ventiladorRoutes);
app.use('/api/mantenimientos', mantenimientoRoutes);
app.use('/api/proveedores', proveedorRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ 
        message: 'API Sistema de Ventiladores',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            usuarios: '/api/usuarios',
            ventiladores: '/api/ventiladores',
            mantenimientos: '/api/mantenimientos',
            proveedores: '/api/proveedores'
        }
    });
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        message: 'Algo salió mal!', 
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});