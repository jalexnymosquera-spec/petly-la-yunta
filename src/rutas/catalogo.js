// =========================================================================
// PETLY - LA YUNTA | Manejadores del catálogo (productos y servicios)
// Reciben la conexión (db) por parámetro para poder probarlos sin MySQL (FPI-14).
// =========================================================================

const SQL_PRODUCTOS = `SELECT p.id_producto, p.id_categoria, c.nombre_categoria, p.nombre_producto,
                              p.descripcion, p.precio, p.precio_promocion, p.en_promocion,
                              p.stock, p.stock_minimo, p.imagen_url
                       FROM productos p
                       INNER JOIN categorias c ON p.id_categoria = c.id_categoria
                       WHERE p.activo = TRUE
                       ORDER BY p.id_producto ASC`;

const SQL_SERVICIOS = `SELECT id_servicio, nombre_servicio, tipo_servicio, descripcion, precio_base, duracion_minutos
                       FROM servicios
                       WHERE activo = TRUE
                       ORDER BY id_servicio ASC`;

function crearManejadoresCatalogo(db, registro = console) {
    return {
        listarProductos: async (req, res) => {
            try {
                const [filas] = await db.execute(SQL_PRODUCTOS);
                res.json({ ok: true, productos: filas });
            } catch (error) {
                registro.error('Error al consultar productos:', error.message);
                res.status(500).json({ ok: false, mensaje: 'Error al obtener el catálogo de productos' });
            }
        },
        listarServicios: async (req, res) => {
            try {
                const [filas] = await db.execute(SQL_SERVICIOS);
                res.json({ ok: true, servicios: filas });
            } catch (error) {
                registro.error('Error al consultar servicios:', error.message);
                res.status(500).json({ ok: false, mensaje: 'Error al obtener los servicios' });
            }
        }
    };
}

module.exports = { crearManejadoresCatalogo };
