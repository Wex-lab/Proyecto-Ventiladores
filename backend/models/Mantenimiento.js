const mongoose = require('mongoose');

const mantenimientoSchema = new mongoose.Schema({
    codigo: {
        type: String,
        required: [true, 'El código es requerido'],
        unique: true,
        uppercase: true,
        trim: true
    },
    ventiladorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ventilador',
        required: [true, 'El ventilador es requerido']
    },
    tipo: {
        type: String,
        enum: {
            values: ['preventivo', 'correctivo', 'calibracion', 'emergencia', 'rutina'],
            message: '{VALUE} no es un tipo válido'
        },
        required: [true, 'El tipo es requerido']
    },
    descripcion: {
        type: String,
        required: [true, 'La descripción es requerida'],
        trim: true
    },
    diagnostico: {
        type: String,
        trim: true
    },
    solucion: {
        type: String,
        trim: true
    },
    fechaSolicitud: {
        type: Date,
        default: Date.now
    },
    fechaProgramada: {
        type: Date,
        required: [true, 'La fecha programada es requerida']
    },
    fechaRealizacion: {
        type: Date
    },
    tecnicoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'El técnico es requerido']
    },
    proveedorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Proveedor'
    },
    duracion: {
        type: Number, // Horas
        min: 0
    },
    costo: {
        type: Number,
        min: 0
    },
    repuestos: [{
        nombre: String,
        cantidad: Number,
        codigo: String,
        costo: Number
    }],
    estado: {
        type: String,
        enum: {
            values: ['pendiente', 'en_proceso', 'completado', 'cancelado'],
            message: '{VALUE} no es un estado válido'
        },
        default: 'pendiente'
    },
    prioridad: {
        type: String,
        enum: ['baja', 'media', 'alta', 'critica'],
        default: 'media'
    },
    observaciones: {
        type: String,
        trim: true
    },
    evidenciaFotos: [String], // URLs de fotos
    documentos: [String], // URLs de documentos
    creadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Índices
mantenimientoSchema.index({ codigo: 1 });
mantenimientoSchema.index({ ventiladorId: 1 });
mantenimientoSchema.index({ tipo: 1 });
mantenimientoSchema.index({ estado: 1 });
mantenimientoSchema.index({ fechaProgramada: 1 });
mantenimientoSchema.index({ prioridad: 1 });

// Middleware para actualizar ventilador después de mantenimiento
mantenimientoSchema.post('save', async function() {
    if (this.estado === 'completado' && this.fechaRealizacion) {
        const Ventilador = mongoose.model('Ventilador');
        await Ventilador.findByIdAndUpdate(this.ventiladorId, {
            ultimoMantenimiento: this.fechaRealizacion,
            proximoMantenimiento: new Date(this.fechaRealizacion.getTime() + (90 * 24 * 60 * 60 * 1000)) // +90 días
        });
    }
});

module.exports = mongoose.model('Mantenimiento', mantenimientoSchema);