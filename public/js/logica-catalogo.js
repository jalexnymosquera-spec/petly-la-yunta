// =========================================================================
// PETLY - LA YUNTA | Reglas puras del catálogo y del carrito (sin DOM)
// Se cargan en el navegador antes de app.js y también se prueban en Node.
// =========================================================================

function precioFinal(producto) {
    const tienePromocionVigente = producto.en_promocion && producto.precio_promocion;
    return tienePromocionVigente ? producto.precio_promocion : producto.precio;
}

function escaparHTML(texto) {
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatearCOP(valor) {
    return '$' + Number(valor).toLocaleString('es-CO') + ' COP';
}

function calcularTotalesCarrito(carrito) {
    return {
        unidades: carrito.reduce((acumulado, item) => acumulado + item.cantidad, 0),
        total: carrito.reduce((acumulado, item) => acumulado + item.precio * item.cantidad, 0)
    };
}

function filtrarPorTexto(productos, texto) {
    const busqueda = texto.toLowerCase();
    return productos.filter(producto =>
        producto.nombre_producto.toLowerCase().includes(busqueda) ||
        producto.descripcion.toLowerCase().includes(busqueda)
    );
}

function filtrarPorCategoria(productos, categoria) {
    if (categoria === 'todas') return productos;
    if (categoria === 'promociones') return productos.filter(producto => producto.en_promocion);
    if (categoria === 'mas_vendidos') return productos.filter(producto => producto.mas_vendido);
    return productos.filter(producto => String(producto.id_categoria) === categoria);
}

// Un producto sin existencias no se puede vender (HU02, escenario "Producto agotado").
function estaAgotado(producto) {
    return producto.stock <= 0;
}

// Regla del carrito: agrega un producto respetando el stock. No toca el DOM para poder probarla
// en aislamiento (FPI-14). Devuelve un carrito nuevo y no modifica el recibido.
// BUG-01 (FPI-15): antes el stock solo se comparaba si el producto ya estaba en el carrito.
function agregarAlCarrito(carrito, producto, cantidadSolicitada) {
    if (!producto) {
        return { ok: false, carrito, mensaje: null };
    }
    if (estaAgotado(producto)) {
        return { ok: false, carrito, mensaje: `"${producto.nombre_producto}" está agotado.` };
    }
    const cantidad = parseInt(cantidadSolicitada, 10) || 1;
    const existente = carrito.find(item => item.id_producto === producto.id_producto);
    const yaEnCarrito = existente ? existente.cantidad : 0;

    if (yaEnCarrito + cantidad > producto.stock) {
        return { ok: false, carrito, mensaje: `Superas el stock disponible (${producto.stock} unidades).` };
    }

    const mensaje = `Se agregaron ${cantidad} unidad(es) de "${producto.nombre_producto}" al carrito.`;
    if (existente) {
        return {
            ok: true,
            carrito: carrito.map(item => item === existente ? { ...item, cantidad: item.cantidad + cantidad } : item),
            mensaje
        };
    }
    return {
        ok: true,
        carrito: [...carrito, {
            id_producto: producto.id_producto,
            nombre: producto.nombre_producto,
            precio: precioFinal(producto),
            stockMax: producto.stock,
            cantidad
        }],
        mensaje
    };
}

if (typeof module !== 'undefined') {
    module.exports = { escaparHTML, precioFinal, formatearCOP, calcularTotalesCarrito, filtrarPorTexto, filtrarPorCategoria, agregarAlCarrito, estaAgotado };
}
