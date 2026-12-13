// =========================================================================
// PETLY - LA YUNTA | Controlador de Registro, Login y Sesiones Seguras
// =========================================================================

const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

// 1. Crear automáticamente el Administrador inicial de La Yunta si no existe aún
async function asegurarAdminInicial() {
    try {
        const emailAdmin = 'admin@layunta.com';
        const [existe] = await pool.execute(
            'SELECT id_usuario FROM usuarios WHERE email = ?',
            [emailAdmin]
        );

        if (existe.length === 0) {
            const passwordEncriptada = await bcrypt.hash('AdminLaYunta2026*', 10);
            await pool.execute(
                `INSERT INTO usuarios (id_rol, nombre_completo, email, telefono, direccion, password_hash)
                 VALUES (1, 'Administrador La Yunta', ?, '3000000000', 'Toledo, Norte de Santander', ?)`,
                [emailAdmin, passwordEncriptada]
            );
            console.log('🔐 Cuenta de Administrador inicial verificada: admin@layunta.com');
        }
    } catch (error) {
        console.error('Error al verificar admin inicial:', error.message);
    }
}

// 2. Registrar un nuevo Cliente (id_rol = 2)
async function registrarCliente(req, res) {
    try {
        const { nombre_completo, email, telefono, direccion, password } = req.body;

        // Validar campos obligatorios en el servidor
        if (!nombre_completo || !email || !telefono || !password) {
            return res.status(400).json({ ok: false, mensaje: 'Todos los campos marcados con * son obligatorios.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ ok: false, mensaje: 'La contraseña debe tener al menos 6 caracteres.' });
        }

        // Comprobar si el correo ya está registrado (consulta preparada contra inyección SQL)
        const [usuariosExistentes] = await pool.execute(
            'SELECT id_usuario FROM usuarios WHERE email = ?',
            [email.trim().toLowerCase()]
        );

        if (usuariosExistentes.length > 0) {
            return res.status(409).json({ ok: false, mensaje: 'Este correo electrónico ya está registrado en Petly.' });
        }

        // Encriptar la contraseña con bcrypt (10 rondas de seguridad)
        const passwordHash = await bcrypt.hash(password, 10);

        // Insertar el nuevo cliente en MySQL
        const [resultado] = await pool.execute(
            `INSERT INTO usuarios (id_rol, nombre_completo, email, telefono, direccion, password_hash)
             VALUES (2, ?, ?, ?, ?, ?)`,
            [
                nombre_completo.trim(),
                email.trim().toLowerCase(),
                telefono.trim(),
                direccion ? direccion.trim() : 'Toledo, Norte de Santander',
                passwordHash
            ]
        );

        // Iniciar sesión automáticamente tras registrarse
        req.session.usuario = {
            id_usuario: resultado.insertId,
            id_rol: 2,
            nombre_rol: 'cliente',
            nombre_completo: nombre_completo.trim(),
            email: email.trim().toLowerCase(),
            telefono: telefono.trim(),
            direccion: direccion ? direccion.trim() : 'Toledo, Norte de Santander'
        };

        res.status(201).json({
            ok: true,
            mensaje: `¡Bienvenido(a) a Petly, ${nombre_completo.trim()}! Tu cuenta ha sido creada.`,
            usuario: req.session.usuario
        });
    } catch (error) {
        console.error('Error en registro:', error.message);
        res.status(500).json({ ok: false, mensaje: 'Error interno al registrar el usuario.' });
    }
}

// 3. Iniciar Sesión (Clientes y Administradores)
async function iniciarSesion(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ ok: false, mensaje: 'Por favor ingresa tu correo y contraseña.' });
        }

        const [filas] = await pool.execute(
            `SELECT u.id_usuario, u.id_rol, r.nombre_rol, u.nombre_completo, u.email,
                    u.telefono, u.direccion, u.password_hash, u.activo
             FROM usuarios u
             INNER JOIN roles r ON u.id_rol = r.id_rol
             WHERE u.email = ?`,
            [email.trim().toLowerCase()]
        );

        if (filas.length === 0) {
            return res.status(401).json({ ok: false, mensaje: 'Correo o contraseña incorrectos.' });
        }

        const usuarioBD = filas[0];

        if (!usuarioBD.activo) {
            return res.status(403).json({ ok: false, mensaje: 'Esta cuenta se encuentra desactivada.' });
        }

        // Comparar la contraseña escrita con el hash encriptado en MySQL
        const passwordValida = await bcrypt.compare(password, usuarioBD.password_hash);
        if (!passwordValida) {
            return res.status(401).json({ ok: false, mensaje: 'Correo o contraseña incorrectos.' });
        }

        // Guardar datos seguros en la sesión (sin incluir jamás el password_hash)
        req.session.usuario = {
            id_usuario: usuarioBD.id_usuario,
            id_rol: usuarioBD.id_rol,
            nombre_rol: usuarioBD.nombre_rol,
            nombre_completo: usuarioBD.nombre_completo,
            email: usuarioBD.email,
            telefono: usuarioBD.telefono,
            direccion: usuarioBD.direccion
        };

        res.json({
            ok: true,
            mensaje: `¡Hola de nuevo, ${usuarioBD.nombre_completo}!`,
            usuario: req.session.usuario
        });
    } catch (error) {
        console.error('Error en login:', error.message);
        res.status(500).json({ ok: false, mensaje: 'Error al procesar el inicio de sesión.' });
    }
}

// 4. Consultar quién tiene la sesión iniciada actualmente
function obtenerSesionActual(req, res) {
    if (req.session && req.session.usuario) {
        return res.json({ ok: true, autenticado: true, usuario: req.session.usuario });
    }
    res.json({ ok: true, autenticado: false, usuario: null });
}

// 5. Cerrar Sesión
function cerrarSesion(req, res) {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ ok: false, mensaje: 'No se pudo cerrar la sesión.' });
        }
        res.clearCookie('connect.sid');
        res.json({ ok: true, mensaje: 'Has cerrado sesión correctamente.' });
    });
}

module.exports = {
    asegurarAdminInicial,
    registrarCliente,
    iniciarSesion,
    obtenerSesionActual,
    cerrarSesion
};