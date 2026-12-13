// Requiere: npm install --save-dev playwright && npx playwright install chromium
// Uso: node tests/e2e/caracterizacion.js "$(pwd)/public/index.html"
// Prueba de caracterización: registra el comportamiento observable del catálogo y el carrito
// Uso: node caracterizacion.js <ruta a index.html>
const { chromium } = require('playwright');
(async () => {
  const ruta = process.argv[2];
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  // Simula que los CDN externos no responden (red 3G caída) para no depender de internet
  await page.route(/cdn\.jsdelivr|fonts\.googleapis/, r => r.abort());
  await page.goto('file://' + ruta);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const r = {};
  await page.evaluate(() => cambiarVista('catalogo'));
  r.tarjetasCatalogo = await page.locator('#contenedorProductos .product-card').count();
  r.tarjetasInicio = await page.locator('#contenedorDestacadosInicio .product-card').count();
  r.preciosCatalogo = await page.locator('#contenedorProductos .price-current').allTextContents();
  // Agregar 2 unidades del producto 1 y 1 del producto 4
  await page.click('#qty-cat-1 + .qty-btn');
  await page.click("#contenedorProductos button:has-text('Agregar') >> nth=0");
  await page.click("#contenedorProductos button:has-text('Agregar') >> nth=3");
  r.contador = await page.textContent('#contadorCarrito');
  r.total = await page.textContent('#totalCarrito');
  // Intentar superar el stock del producto 4 (stock 4)
  for (let i = 0; i < 5; i++) await page.click('#qty-cat-4 + .qty-btn');
  r.valorMaxProducto4 = await page.inputValue('#qty-cat-4');
  // Buscador
  await page.fill('#inputBuscador', 'gato');
  r.resultadosBusquedaGato = await page.locator('#contenedorProductos .product-card').count();
  await page.fill('#inputBuscador', 'zzz');
  r.mensajeSinResultados = (await page.textContent('#contenedorProductos')).trim();
  await page.fill('#inputBuscador', '');
  // Filtro promociones
  await page.click("#filtrosCategorias button[data-categoria='promociones']");
  r.promociones = await page.locator('#contenedorProductos .product-card').count();
  // Cita con nombre que contiene HTML (prueba de inyección)
  await page.evaluate(() => cambiarVista('citas'));
  await page.fill('#citaNombreMascota', '<img src=x onerror="window.__xss=1">Max');
  await page.selectOption('#citaEspecie', { index: 1 });
  await page.selectOption('#citaTamano', { index: 1 });
  await page.selectOption('#citaServicio', { index: 1 });
  const hoy = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  await page.fill('#citaFecha', hoy);
  await page.selectOption('#citaHora', { index: 1 });
  await page.click("#formAgendarCita button[type='submit']");
  await page.waitForTimeout(300);
  r.xssEjecutado = await page.evaluate(() => window.__xss === 1);
  r.erroresJS = errores;
  console.log(JSON.stringify(r, null, 2));
  await browser.close();
})();
