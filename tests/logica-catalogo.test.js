// Pruebas unitarias de las reglas puras del catálogo (node --test)
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
    escaparHTML, precioFinal, formatearCOP, calcularTotalesCarrito, filtrarPorTexto, filtrarPorCategoria
} = require('../public/js/logica-catalogo.js');

const catalogo = [
    { id_producto: 1, id_categoria: 1, nombre_producto: 'Concentrado Premium Adultos 10kg', descripcion: 'Para perros adultos', precio: 98000, precio_promocion: 89900, en_promocion: true, mas_vendido: true },
    { id_producto: 2, id_categoria: 1, nombre_producto: 'Alimento Completo Gatos Salmón 3kg', descripcion: 'Cuidado urinario en gatos', precio: 46000, precio_promocion: null, en_promocion: false, mas_vendido: true },
    { id_producto: 4, id_categoria: 3, nombre_producto: 'Kit Collar + Correa', descripcion: 'Paseos seguros', precio: 35000, precio_promocion: null, en_promocion: false, mas_vendido: false }
];

test('precioFinal usa el precio de promoción solo si la promoción está activa y tiene precio', () => {
    assert.equal(precioFinal(catalogo[0]), 89900);
    assert.equal(precioFinal(catalogo[1]), 46000);
    assert.equal(precioFinal({ precio: 50000, precio_promocion: 40000, en_promocion: false }), 50000);
    assert.equal(precioFinal({ precio: 50000, precio_promocion: null, en_promocion: true }), 50000);
});

test('formatearCOP usa separador de miles colombiano', () => {
    assert.equal(formatearCOP(214800), '$214.800 COP');
});

test('calcularTotalesCarrito suma unidades y total en pesos enteros', () => {
    const carrito = [{ precio: 89900, cantidad: 2 }, { precio: 35000, cantidad: 1 }];
    assert.deepEqual(calcularTotalesCarrito(carrito), { unidades: 3, total: 214800 });
    assert.deepEqual(calcularTotalesCarrito([]), { unidades: 0, total: 0 });
});

test('filtrarPorTexto ignora mayúsculas y busca en nombre y descripción', () => {
    assert.equal(filtrarPorTexto(catalogo, 'GATO').length, 1);
    assert.equal(filtrarPorTexto(catalogo, 'perros').length, 1);
    assert.equal(filtrarPorTexto(catalogo, 'zzz').length, 0);
});

test('filtrarPorCategoria soporta todas, promociones, más vendidos e id de categoría', () => {
    assert.equal(filtrarPorCategoria(catalogo, 'todas').length, 3);
    assert.equal(filtrarPorCategoria(catalogo, 'promociones').length, 1);
    assert.equal(filtrarPorCategoria(catalogo, 'mas_vendidos').length, 2);
    assert.equal(filtrarPorCategoria(catalogo, '1').length, 2);
});

test('escaparHTML neutraliza etiquetas y atributos inyectados', () => {
    assert.equal(escaparHTML('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    assert.equal(escaparHTML('Max & Luna'), 'Max &amp; Luna');
});
