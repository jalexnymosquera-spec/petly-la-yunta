// =========================================================================
// PETLY - LA YUNTA | Vigilantes de Seguridad (Sesión y Rol Administrador)
// =========================================================================

// 1. Verificar que el usuario haya iniciado sesión (Cliente o Administrador)
function verificarSesion(req, res, next) {
    if (!req.session || !req.session.usuario) {
        return res.status(401).json({
            ok: false,
            mensaje: 'Debes iniciar sesión en Petly para realizar esta acción.'
        });
    }
    next();
}

// 2. Verificar que el usuario sea exclusivamente ADMINISTRADOR (id_rol === 1)
function verificarAdmin(req, res, next) {
    if (!req.session || !req.session.usuario || req.session.usuario.id_rol !== 1) {
        return res.status(403).json({
            ok: false,
            mensaje: 'Acceso denegado: Se requieren permisos de Administrador de La Yunta.'
        });
    }
    next();
}

module.exports = {
    verificarSesion,
    verificarAdmin
};