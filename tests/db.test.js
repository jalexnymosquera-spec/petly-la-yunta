// verificarConexionBD con un MOCK de la conexión: aquí sí importa la interacción.
// Si release() no se llama, la conexión nunca vuelve al pool y con 10 llamadas el servidor se bloquea.
const { test, mock } = require('node:test');
const assert = require('node:assert/strict');
const { verificarConexionBD } = require('../src/config/db.js');

test('libera la conexión exactamente una vez cuando MySQL responde', async () => {
    const conexionMock = { release: mock.fn() };
    const poolFalso = { getConnection: async () => conexionMock };
    mock.method(console, 'log', () => {});

    const resultado = await verificarConexionBD(poolFalso);

    assert.equal(resultado, true);
    assert.equal(conexionMock.release.mock.callCount(), 1);
    mock.restoreAll();
});

test('devuelve false y no intenta liberar nada cuando MySQL no responde', async () => {
    const poolFalso = { getConnection: async () => { throw new Error('Access denied'); } };
    const errorMock = mock.method(console, 'error', () => {});

    const resultado = await verificarConexionBD(poolFalso);

    assert.equal(resultado, false);
    assert.equal(errorMock.mock.callCount(), 1);
    mock.restoreAll();
});
