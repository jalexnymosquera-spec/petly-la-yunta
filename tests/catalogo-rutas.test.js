// Manejadores de /api/productos con un STUB de la base de datos: respuestas fijas, sin MySQL.
// No se verifica cómo se llamó a db.execute (eso sería un mock innecesario y frágil):
// solo importa lo que recibe el cliente.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { crearManejadoresCatalogo } = require('../src/rutas/catalogo.js');

function respuestaFalsa() {
    return {
        codigo: 200, cuerpo: null,
        status(c) { this.codigo = c; return this; },
        json(c) { this.cuerpo = c; return this; }
    };
}
const registroSilencioso = { error() {} };

test('listarProductos devuelve los productos que entrega la base de datos', async () => {
    const filas = [{ id_producto: 1, nombre_producto: 'Concentrado Premium Adultos 10kg', precio: 98000, stock: 18 }];
    const dbStub = { execute: async () => [filas, []] };
    const res = respuestaFalsa();

    await crearManejadoresCatalogo(dbStub, registroSilencioso).listarProductos({}, res);

    assert.equal(res.codigo, 200);
    assert.deepEqual(res.cuerpo, { ok: true, productos: filas });
});

test('listarProductos responde 500 con un mensaje claro si MySQL falla', async () => {
    const dbStub = { execute: async () => { throw new Error('ECONNREFUSED'); } };
    const res = respuestaFalsa();

    await crearManejadoresCatalogo(dbStub, registroSilencioso).listarProductos({}, res);

    assert.equal(res.codigo, 500);
    assert.deepEqual(res.cuerpo, { ok: false, mensaje: 'Error al obtener el catálogo de productos' });
    assert.ok(!JSON.stringify(res.cuerpo).includes('ECONNREFUSED'), 'no debe exponer el error interno al cliente');
});
