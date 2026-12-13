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

if (typeof module !== 'undefined') {
    module.exports = { escaparHTML, precioFinal, formatearCOP, calcularTotalesCarrito, filtrarPorTexto, filtrarPorCategoria };
}
