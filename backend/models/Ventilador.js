const mongoose = require('mongoose');

const ventiladorSchema = new mongoose.Schema({
    codigo: {
        type: String,
        required: [true, 'El código es requerido'],
        unique: true,
        uppercase: true,
        trim: true
    },
    modelo: {
        type: String,
        required: [true, 'El modelo es requerido'],
        trim: true
    },
    marca: {
        type: String,
        required: [true, 'La marca es requerida'],
        trim: true
    },
    numeroSerie: {
        type: String,
        required: [true, 'El número de serie es requerido'],
        unique: true,
        uppercase: true,
        trim: true
    },
    proveedorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Proveedor',
        required: [true, 'El proveedor es requerido']
    },
    ubicacion: {
        type: String,
        required: [true, 'La ubicación es requerida'],
        trim: true
    },
    departamento: {
        type: String,
        required: [true, 'El departamento es requerido'],
        trim: true
    },
    piso: {
        type: String,
        trim: true
    },
    sala: {
        type: String,
        trim: true
    },
    estado: {
        type: String,
        enum: {
            values: ['operativo', 'mantenimiento', 'falla', 'reserva', 'baja'],
            message: '{VALUE} no es un estado válido'
        },
        default: 'operativo'
    },
    fechaAdquisicion: {
        type: Date,
        required: [true, 'La fecha de adquisición es requerida']
    },
    fechaInstalacion: {
        type: Date,
        required: [true, 'La fecha de instalación es requerida']
    },
    garantiaHasta: {
        type: Date
    },
    ultimoMantenimiento: {
        type: Date
    },
    proximoMantenimiento: {
        type: Date
    },
    horasUso: {
        type: Number,
        default: 0
    },
    observaciones: {
        type: String,
        trim: true
    },
    qrCode: {
        type: String
    },
    creadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    modificadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario'
    },
    activo: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Índices para búsqueda rápida
ventiladorSchema.index({ codigo: 1 });
ventiladorSchema.index({ numeroSerie: 1 });
ventiladorSchema.index({ estado: 1 });
ventiladorSchema.index({ ubicacion: 1 });
ventiladorSchema.index({ proveedorId: 1 });
ventiladorSchema.index({ fechaInstalacion: -1 });

// Virtual para contar mantenimientos
ventiladorSchema.virtual('mantenimientos', {
    ref: 'Mantenimiento',
    localField: '_id',
    foreignField: 'ventiladorId',
    count: true
});

// Middleware para registrar quién modificó
ventiladorSchema.pre('save', function(next) {
    if (this.isModified()) {
        this.modificadoPor = this.creadoPor; // En una implementación real, sería el usuario actual
    }
    next();
});

module.exports = mongoose.model('Ventilador', ventiladorSchema);