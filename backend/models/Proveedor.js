const mongoose = require('mongoose');

const proveedorSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre es requerido'],
        unique: true,
        trim: true
    },
    tipo: {
        type: String,
        enum: {
            values: ['equipos', 'repuestos', 'servicios', 'completo'],
            message: '{VALUE} no es un tipo válido'
        },
        default: 'completo'
    },
    ruc: {
        type: String,
        required: [true, 'El RUC es requerido'],
        unique: true,
        trim: true
    },
    direccion: {
        type: String,
        required: [true, 'La dirección es requerida'],
        trim: true
    },
    telefono: {
        type: String,
        required: [true, 'El teléfono es requerido'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'El email es requerido'],
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Por favor ingresa un email válido']
    },
    contactoPrincipal: {
        nombre: String,
        cargo: String,
        telefono: String,
        email: String
    },
    servicios: [{
        tipo: String,
        descripcion: String
    }],
    tiempoRespuesta: {
        type: Number, // Horas
        default: 24
    },
    calificacion: {
        type: Number,
        min: 1,
        max: 5,
        default: 3
    },
    activo: {
        type: Boolean,
        default: true
    },
    observaciones: {
        type: String,
        trim: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual para contar ventiladores
proveedorSchema.virtual('ventiladores', {
    ref: 'Ventilador',
    localField: '_id',
    foreignField: 'proveedorId',
    count: true
});

// Índices
proveedorSchema.index({ nombre: 1 });
proveedorSchema.index({ ruc: 1 });
proveedorSchema.index({ tipo: 1 });
proveedorSchema.index({ activo: 1 });

module.exports = mongoose.model('Proveedor', proveedorSchema);