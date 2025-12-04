const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Usuario = require('../models/Usuario');

// Registro de usuario (solo admin)
router.post('/registro', async (req, res) => {
    try {
        const { nombre, email, password, rol, institucion, telefono } = req.body;
        
        // Verificar si usuario ya existe
        const usuarioExistente = await Usuario.findOne({ email });
        if (usuarioExistente) {
            return res.status(400).json({
                success: false,
                message: 'El email ya está registrado.'
            });
        }
        
        // Crear usuario
        const usuario = await Usuario.create({
            nombre,
            email,
            password,
            rol: rol || 'tecnico',
            institucion,
            telefono
        });
        
        // Generar token
        const token = generarToken(usuario._id);
        
        res.status(201).json({
            success: true,
            token,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol,
                institucion: usuario.institucion,
                telefono: usuario.telefono
            }
        });
        
    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({
            success: false,
            message: 'Error al registrar usuario.',
            error: error.message
        });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Validar email y password
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Por favor ingresa email y contraseña.'
            });
        }
        
        // Buscar usuario
        const usuario = await Usuario.findOne({ email }).select('+password');
        
        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas.'
            });
        }
        
        // Verificar password
        const passwordValido = await usuario.compararPassword(password);
        
        if (!passwordValido) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas.'
            });
        }
        
        // Verificar si usuario está activo
        if (!usuario.activo) {
            return res.status(401).json({
                success: false,
                message: 'Usuario desactivado. Contacta al administrador.'
            });
        }
        
        // Generar token
        const token = generarToken(usuario._id);
        
        // Actualizar último acceso
        usuario.ultimoAcceso = new Date();
        await usuario.save();
        
        res.json({
            success: true,
            token,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol,
                institucion: usuario.institucion,
                telefono: usuario.telefono,
                especialidad: usuario.especialidad
            }
        });
        
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            success: false,
            message: 'Error en el servidor.'
        });
    }
});

// Olvidé mi contraseña
router.post('/olvide-password', async (req, res) => {
    try {
        const { email } = req.body;
        
        const usuario = await Usuario.findOne({ email });
        
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'No existe un usuario con ese email.'
            });
        }
        
        // Generar token de recuperación
        const resetToken = usuario.generarResetToken();
        await usuario.save({ validateBeforeSave: false });
        
        // Aquí enviarías el email con el token
        // Por ahora solo lo retornamos para pruebas
        res.json({
            success: true,
            message: 'Token de recuperación generado.',
            resetToken // En producción, quitar esto y enviar por email
        });
        
    } catch (error) {
        console.error('Error en olvidé password:', error);
        res.status(500).json({
            success: false,
            message: 'Error en el servidor.'
        });
    }
});

// Resetear contraseña
router.put('/reset-password/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;
        
        // Hash el token recibido
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');
        
        // Buscar usuario con token válido
        const usuario = await Usuario.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });
        
        if (!usuario) {
            return res.status(400).json({
                success: false,
                message: 'Token inválido o expirado.'
            });
        }
        
        // Actualizar contraseña
        usuario.password = password;
        usuario.resetPasswordToken = undefined;
        usuario.resetPasswordExpire = undefined;
        
        await usuario.save();
        
        // Generar nuevo token de sesión
        const nuevoToken = generarToken(usuario._id);
        
        res.json({
            success: true,
            token: nuevoToken,
            message: 'Contraseña actualizada exitosamente.'
        });
        
    } catch (error) {
        console.error('Error en reset password:', error);
        res.status(500).json({
            success: false,
            message: 'Error en el servidor.'
        });
    }
});

// Obtener mi perfil
router.get('/mi-perfil', async (req, res) => {
    try {
        // El token debe venir en el header Authorization
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No hay token.'
            });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const usuario = await Usuario.findById(decoded.id);
        
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado.'
            });
        }
        
        res.json({
            success: true,
            usuario
        });
        
    } catch (error) {
        console.error('Error obteniendo perfil:', error);
        res.status(500).json({
            success: false,
            message: 'Error en el servidor.'
        });
    }
});

// Función para generar token JWT
function generarToken(id) {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '24h' }
    );
}

module.exports = router;