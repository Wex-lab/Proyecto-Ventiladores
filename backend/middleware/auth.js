const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// Middleware para verificar token
exports.verificarToken = async (req, res, next) => {
    try {
        // Obtener token del header
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ 
                success: false,
                message: 'Acceso denegado. No hay token.' 
            });
        }
        
        // Verificar token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Buscar usuario
        const usuario = await Usuario.findById(decoded.id).select('-password');
        
        if (!usuario) {
            return res.status(401).json({ 
                success: false,
                message: 'Usuario no encontrado.' 
            });
        }
        
        if (!usuario.activo) {
            return res.status(401).json({ 
                success: false,
                message: 'Usuario desactivado.' 
            });
        }
        
        // Agregar usuario a la request
        req.usuario = usuario;
        
        // Actualizar último acceso
        usuario.ultimoAcceso = new Date();
        await usuario.save();
        
        next();
    } catch (error) {
        console.error('Error de autenticación:', error.message);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                success: false,
                message: 'Token inválido.' 
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false,
                message: 'Token expirado.' 
            });
        }
        
        res.status(500).json({ 
            success: false,
            message: 'Error en la autenticación.' 
        });
    }
};

// Middleware para verificar roles
exports.verificarRol = (...roles) => {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({ 
                success: false,
                message: 'Usuario no autenticado.' 
            });
        }
        
        if (!roles.includes(req.usuario.rol)) {
            return res.status(403).json({ 
                success: false,
                message: `Acceso denegado. Rol ${req.usuario.rol} no tiene permisos.` 
            });
        }
        
        next();
    };
};

// Middleware para permisos específicos
exports.permisos = {
    // Permisos de administrador
    admin: (req, res, next) => {
        if (req.usuario.rol === 'admin') {
            return next();
        }
        res.status(403).json({ 
            success: false,
            message: 'Solo administradores pueden realizar esta acción.' 
        });
    },
    
    // Permisos para gestionar usuarios
    gestionarUsuarios: (req, res, next) => {
        const rolesPermitidos = ['admin', 'supervisor'];
        if (rolesPermitidos.includes(req.usuario.rol)) {
            return next();
        }
        res.status(403).json({ 
            success: false,
            message: 'No tienes permisos para gestionar usuarios.' 
        });
    },
    
    // Permisos para gestionar ventiladores
    gestionarVentiladores: (req, res, next) => {
        const rolesPermitidos = ['admin', 'supervisor', 'tecnico'];
        if (rolesPermitidos.includes(req.usuario.rol)) {
            return next();
        }
        res.status(403).json({ 
            success: false,
            message: 'No tienes permisos para gestionar ventiladores.' 
        });
    },
    
    // Permisos específicos para proveedores
    proveedorAcceso: async (req, res, next) => {
        if (req.usuario.rol === 'proveedor') {
            // Los proveedores solo pueden ver/modificar sus propios datos
            if (req.params.id && req.params.id !== req.usuario._id.toString()) {
                return res.status(403).json({ 
                    success: false,
                    message: 'Los proveedores solo pueden acceder a sus propios datos.' 
                });
            }
        }
        next();
    }
};