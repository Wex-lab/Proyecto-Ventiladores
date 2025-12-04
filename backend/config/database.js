const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Cadena de conexión de MongoDB Atlas
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sistema_ventiladores';
        
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        
        console.log('✅ MongoDB conectado exitosamente');
        
        // Crear índices para mejor rendimiento
        await crearIndices();
        
    } catch (error) {
        console.error('❌ Error conectando a MongoDB:', error.message);
        process.exit(1);
    }
};

async function crearIndices() {
    try {
        const Ventilador = require('../models/Ventilador');
        const Usuario = require('../models/Usuario');
        
        // Crear índices únicos
        await Ventilador.collection.createIndex({ codigo: 1 }, { unique: true });
        await Ventilador.collection.createIndex({ numeroSerie: 1 }, { unique: true });
        await Usuario.collection.createIndex({ email: 1 }, { unique: true });
        
        console.log('✅ Índices creados exitosamente');
    } catch (error) {
        console.error('Error creando índices:', error.message);
    }
}

module.exports = connectDB;