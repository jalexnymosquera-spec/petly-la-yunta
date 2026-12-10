// Configuración de ESLint para el paso "Lint" del pipeline de CI (FPI-15)
const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
    { ignores: ['node_modules/**', 'tests/e2e/**'] },
    js.configs.recommended,
    {
        files: ['src/**/*.js', 'tests/**/*.js', 'eslint.config.js'],
        languageOptions: { sourceType: 'commonjs', globals: globals.node }
    },
    {
        files: ['public/js/logica-catalogo.js'],
        languageOptions: { sourceType: 'script', globals: { module: 'readonly' } }
    },
    {
        files: ['public/app.js'],
        languageOptions: {
            sourceType: 'script',
            globals: {
                ...globals.browser,
                bootstrap: 'readonly',
                // Reglas puras definidas en js/logica-catalogo.js y usadas por app.js
                escaparHTML: 'readonly', precioFinal: 'readonly', formatearCOP: 'readonly',
                calcularTotalesCarrito: 'readonly', filtrarPorTexto: 'readonly',
                filtrarPorCategoria: 'readonly', agregarAlCarrito: 'readonly',
                estaAgotado: 'readonly'
            }
        }
    }
];
