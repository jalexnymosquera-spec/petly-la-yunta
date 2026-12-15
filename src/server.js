// =========================================================================
// PETLY - LA YUNTA | Servidor Principal (Backend con Node.js y Express)
// =========================================================================

const express = require('express');
const path = require('path');
const session = require('express-session');
require('dotenv').config();

const { pool, verificarConexionBD } = require('./config/db');
const {
    asegurarAdminInicial,
    registrarCliente,
    iniciarSesion,
    obtenerSesionActual,
    cerrarSesion
} = require('./controllers/authController');

const app = express();
const PORT = process.env.PORT || 3000;

// Sin SESSION_SECRET cualquiera podría falsificar sesiones: el servidor no arranca sin ella (deuda D4)
if (!process.env.SESSION_SECRET) {
    console.error('❌ Falta SESSION_SECRET en el archivo .env. Copia .env.example a .env y define un valor largo y aleatorio.');
    process.exit(1);
}

// 1. Middlewares para procesar datos JSON y formularios
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Configuración segura de sesiones
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 4
    }
}));

// 3. Servir los archivos visuales de la carpeta "public"
app.use(express.static(path.join(__dirname, '../public')));

// 4. RUTAS DE AUTENTICACIÓN Y USUARIOS (FASE 8)
app.post('/api/auth/registro', registrarCliente);
app.post('/api/auth/login', iniciarSesion);
app.get('/api/auth/sesion', obtenerSesionActual);
app.post('/api/auth/logout', cerrarSesion);

// 5. RUTA DE CATÁLOGO REAL DESDE MYSQL
app.get('/api/productos', async (req, res) => {
    try {
        const [filas] = await pool.execute(
            `SELECT p.id_producto, p.id_categoria, c.nombre_categoria, p.nombre_producto,
                    p.descripcion, p.precio, p.precio_promocion, p.en_promocion,
                    p.stock, p.stock_minimo, p.imagen_url
             FROM productos p
             INNER JOIN categorias c ON p.id_categoria = c.id_categoria
             WHERE p.activo = TRUE
             ORDER BY p.id_producto ASC`
        );
        res.json({ ok: true, productos: filas });
    } catch (error) {
        console.error('Error al consultar productos:', error.message);
        res.status(500).json({ ok: false, mensaje: 'Error al obtener el catálogo de productos' });
    }
});

// 6. RUTA DE SERVICIOS DESDE MYSQL
app.get('/api/servicios', async (req, res) => {
    try {
        const [filas] = await pool.execute(
            `SELECT id_servicio, nombre_servicio, tipo_servicio, descripcion, precio_base, duracion_minutos
             FROM servicios
             WHERE activo = TRUE
             ORDER BY id_servicio ASC`
        );
        res.json({ ok: true, servicios: filas });
    } catch (error) {
        console.error('Error al consultar servicios:', error.message);
        res.status(500).json({ ok: false, mensaje: 'Error al obtener los servicios' });
    }
});

// 7. Iniciar el servidor, verificar MySQL y asegurar cuenta Admin
app.listen(PORT, async () => {
    console.log('==========================================================');
    console.log(`🐾 Servidor de PETLY (La Yunta) activo en: http://localhost:${PORT}`);
    await verificarConexionBD();
    await asegurarAdminInicial();
    console.log('==========================================================');
});