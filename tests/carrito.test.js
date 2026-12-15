// Caja Blanca: un caso por cada camino independiente de agregarAlCarrito.
// FPI-14: V(G) = 5 (C1 a C5). FPI-15, corrección de BUG-01: V(G) = 7 (se agregan C6 y C7).
// Función pura: no necesita dobles de prueba.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { agregarAlCarrito } = require('../public/js/logica-catalogo.js');

const collar = { id_producto: 4, nombre_producto: 'Kit Collar + Correa', precio: 35000, precio_promocion: null, en_promocion: false, stock: 4 };
const enCarrito = (cantidad) => [{ id_producto: 4, nombre: 'Kit Collar + Correa', precio: 35000, stockMax: 4, cantidad }];

test('C1 · producto inexistente: no agrega nada y no cambia el carrito', () => {
    const carrito = enCarrito(1);
    const r = agregarAlCarrito(carrito, undefined, 1);
    assert.equal(r.ok, false);
    assert.equal(r.carrito, carrito);
});

test('C2 · cantidad no numérica: se toma 1 unidad', () => {
    const r = agregarAlCarrito([], collar, 'abc');
    assert.equal(r.ok, true);
    assert.equal(r.carrito[0].cantidad, 1);
});

test('C3 · producto nuevo: se agrega con su precio vigente y su stock máximo', () => {
    const r = agregarAlCarrito([], collar, '2');
    assert.deepEqual(r.carrito, enCarrito(2));
});

test('C4 · producto ya en el carrito que supera el stock: se rechaza sin modificar el carrito', () => {
    const carrito = enCarrito(2);
    const r = agregarAlCarrito(carrito, collar, '3');
    assert.equal(r.ok, false);
    assert.equal(r.mensaje, 'Superas el stock disponible (4 unidades).');
    assert.equal(r.carrito[0].cantidad, 2);
});

test('C5 · producto ya en el carrito dentro del stock: suma las unidades sin mutar el carrito original', () => {
    const carrito = enCarrito(2);
    const r = agregarAlCarrito(carrito, collar, '2');
    assert.equal(r.ok, true);
    assert.equal(r.carrito[0].cantidad, 4);
    assert.equal(carrito[0].cantidad, 2);
});

test('C6 · producto agotado (stock 0): se rechaza con mensaje claro (BUG-01)', () => {
    const r = agregarAlCarrito([], { ...collar, stock: 0 }, 1);
    assert.equal(r.ok, false);
    assert.equal(r.mensaje, '"Kit Collar + Correa" está agotado.');
    assert.deepEqual(r.carrito, []);
});

test('C7 · producto nuevo que pide más unidades que el stock: se rechaza (BUG-01)', () => {
    const r = agregarAlCarrito([], collar, '5');
    assert.equal(r.ok, false);
    assert.equal(r.mensaje, 'Superas el stock disponible (4 unidades).');
});
