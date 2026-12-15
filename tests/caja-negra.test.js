// Caja Negra: casos derivados de los criterios Gherkin de la FPI-06, sin mirar la implementación.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { filtrarPorCategoria, agregarAlCarrito } = require('../public/js/logica-catalogo.js');

const catalogo = [
    { id_producto: 1, id_categoria: 1, nombre_producto: 'Concentrado Premium Adultos 10kg', precio: 98000, stock: 18 },
    { id_producto: 2, id_categoria: 2, nombre_producto: 'Alimento Completo Gatos Salmón 3kg', precio: 46000, stock: 12 },
    { id_producto: 5, id_categoria: 2, nombre_producto: 'Arena Sanitaria Gatos 4kg', precio: 28000, stock: 0 },
    { id_producto: 4, id_categoria: 3, nombre_producto: 'Kit Collar + Correa', precio: 35000, stock: 3 }
];

test('CN-01 · HU02 "Filtro exacto": al elegir una categoría se muestran solo sus productos', () => {
    const resultado = filtrarPorCategoria(catalogo, '2');
    assert.deepEqual(resultado.map(p => p.id_producto), [2, 5]);
    assert.ok(resultado.every(p => p.id_categoria === 2));
});

test('CN-02 · HU02 "Producto agotado": un producto con stock 0 no se puede agregar al carrito (BUG-01)', () => {
    const resultado = agregarAlCarrito([], catalogo[2], 1);
    assert.equal(resultado.ok, false);
    assert.equal(resultado.mensaje, '"Arena Sanitaria Gatos 4kg" está agotado.');
    assert.deepEqual(resultado.carrito, []);
});

test('CN-03 · HU04: con 2 unidades en el carrito y stock 3, pedir 2 más se rechaza y el carrito no cambia', () => {
    const carrito = [{ id_producto: 4, nombre: 'Kit Collar + Correa', precio: 35000, stockMax: 3, cantidad: 2 }];
    const resultado = agregarAlCarrito(carrito, catalogo[3], 2);
    assert.equal(resultado.ok, false);
    assert.equal(resultado.mensaje, 'Superas el stock disponible (3 unidades).');
    assert.equal(resultado.carrito[0].cantidad, 2);
});
