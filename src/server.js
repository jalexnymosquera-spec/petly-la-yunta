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
const { crearManejadoresCatalogo } = require('./rutas/catalogo');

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

// 5 y 6. Catálogo de productos y servicios desde MySQL (manejadores en src/rutas/catalogo.js)
const catalogo = crearManejadoresCatalogo(pool);
app.get('/api/productos', catalogo.listarProductos);
app.get('/api/servicios', catalogo.listarServicios);

// 7. Iniciar el servidor, verificar MySQL y asegurar cuenta Admin
app.listen(PORT, async () => {
    console.log('==========================================================');
    console.log(`🐾 Servidor de PETLY (La Yunta) activo en: http://localhost:${PORT}`);
    await verificarConexionBD();
    await asegurarAdminInicial();
    console.log('==========================================================');
});