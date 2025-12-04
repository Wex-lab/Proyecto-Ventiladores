const express = require('express');
const router = express.Router();
const Ventilador = require('../models/Ventilador');
const { verificarToken, verificarRol, permisos } = require('../middleware/auth');

// Aplicar autenticación a todas las rutas
router.use(verificarToken);

// Obtener todos los ventiladores (todos los roles pueden ver)
router.get('/', async (req, res) => {
    try {
        let query = { activo: true };
        
        // Proveedores solo ven sus equipos
        if (req.usuario.rol === 'proveedor') {
            // Esto sería más complejo en realidad, necesitaríamos relacionar usuario con proveedor
            // Por ahora asumimos que proveedor ve todos
        }
        
        const ventiladores = await Ventilador.find(query)
            .populate('proveedorId', 'nombre telefono email')
            .populate('creadoPor', 'nombre email')
            .sort('-createdAt');
        
        res.json({
            success: true,
            count: ventiladores.length,
            data: ventiladores
        });
        
    } catch (error) {
        console.error('Error obteniendo ventiladores:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo ventiladores.'
        });
    }
});

// Obtener un ventilador específico
router.get('/:id', async (req, res) => {
    try {
        const ventilador = await Ventilador.findById(req.params.id)
            .populate('proveedorId', 'nombre telefono email contactoPrincipal')
            .populate('creadoPor', 'nombre email')
            .populate('modificadoPor', 'nombre email');
        
        if (!ventilador || !ventilador.activo) {
            return res.status(404).json({
                success: false,
                message: 'Ventilador no encontrado.'
            });
        }
        
        res.json({
            success: true,
            data: ventilador
        });
        
    } catch (error) {
        console.error('Error obteniendo ventilador:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo ventilador.'
        });
    }
});

// Crear nuevo ventilador (admin, supervisor, tecnico)
router.post('/', permisos.gestionarVentiladores, async (req, res) => {
    try {
        // Agregar usuario creador
        req.body.creadoPor = req.usuario._id;
        
        // Verificar si código ya existe
        const codigoExistente = await Ventilador.findOne({ 
            codigo: req.body.codigo,
            activo: true 
        });
        
        if (codigoExistente) {
            return res.status(400).json({
                success: false,
                message: 'El código del ventilador ya existe.'
            });
        }
        
        // Verificar si número de serie ya existe
        const serieExistente = await Ventilador.findOne({ 
            numeroSerie: req.body.numeroSerie,
            activo: true 
        });
        
        if (serieExistente) {
            return res.status(400).json({
                success: false,
                message: 'El número de serie ya existe.'
            });
        }
        
        const ventilador = await Ventilador.create(req.body);
        
        res.status(201).json({
            success: true,
            message: 'Ventilador creado exitosamente.',
            data: ventilador
        });
        
    } catch (error) {
        console.error('Error creando ventilador:', error);
        
        if (error.name === 'ValidationError') {
            const mensajes = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                message: 'Error de validación.',
                errors: mensajes
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Error creando ventilador.'
        });
    }
});

// Actualizar ventilador (admin, supervisor, tecnico)
router.put('/:id', permisos.gestionarVentiladores, async (req, res) => {
    try {
        let ventilador = await Ventilador.findById(req.params.id);
        
        if (!ventilador || !ventilador.activo) {
            return res.status(404).json({
                success: false,
                message: 'Ventilador no encontrado.'
            });
        }
        
        // Verificar restricciones de rol
        if (req.usuario.rol === 'tecnico') {
            // Técnicos no pueden cambiar proveedor ni código
            delete req.body.proveedorId;
            delete req.body.codigo;
            delete req.body.numeroSerie;
        }
        
        // Actualizar
        ventilador = await Ventilador.findByIdAndUpdate(
            req.params.id,
            { 
                ...req.body,
                modificadoPor: req.usuario._id 
            },
            { 
                new: true,
                runValidators: true 
            }
        );
        
        res.json({
            success: true,
            message: 'Ventilador actualizado exitosamente.',
            data: ventilador
        });
        
    } catch (error) {
        console.error('Error actualizando ventilador:', error);
        res.status(500).json({
            success: false,
            message: 'Error actualizando ventilador.'
        });
    }
});

// Eliminar ventilador (solo admin)
router.delete('/:id', permisos.admin, async (req, res) => {
    try {
        const ventilador = await Ventilador.findById(req.params.id);
        
        if (!ventilador) {
            return res.status(404).json({
                success: false,
                message: 'Ventilador no encontrado.'
            });
        }
        
        // Soft delete (marcar como inactivo)
        ventilador.activo = false;
        await ventilador.save();
        
        res.json({
            success: true,
            message: 'Ventilador eliminado exitosamente.'
        });
        
    } catch (error) {
        console.error('Error eliminando ventilador:', error);
        res.status(500).json({
            success: false,
            message: 'Error eliminando ventilador.'
        });
    }
});

// Ruta especial para proveedores
router.get('/proveedor/mis-equipos', verificarRol('proveedor'), async (req, res) => {
    try {
        // Suponiendo que el usuario proveedor tiene un campo proveedorId
        const ventiladores = await Ventilador.find({
            proveedorId: req.usuario.proveedorId, // Esto requeriría modificar el modelo de usuario
            activo: true
        });
        
        res.json({
            success: true,
            count: ventiladores.length,
            data: ventiladores
        });
        
    } catch (error) {
        console.error('Error obteniendo equipos del proveedor:', error);
        res.status(500).json({
            success: false,
            message: 'Error obteniendo equipos.'
        });
    }
});

module.exports = router;