// =========================================================================
// PETLY - LA YUNTA | Lógica de la interfaz pública (vistas, catálogo y carrito)
// Antes estaba embebida en index.html; las reglas puras están en js/logica-catalogo.js
// =========================================================================

const productosCatalogo = [
    {
        id_producto: 1,
        id_categoria: 1,
        nombre_producto: 'Concentrado Premium Adultos 10kg',
        descripcion: 'Alimento balanceado rico en proteínas y vitaminas para perros adultos de todas las razas.',
        precio: 98000,
        precio_promocion: 89900,
        en_promocion: true,
        mas_vendido: true,
        stock: 18,
        icono: 'bi-bag-heart-fill'
    },
    {
        id_producto: 2,
        id_categoria: 1,
        nombre_producto: 'Alimento Completo Gatos Salmón 3kg',
        descripcion: 'Nutrición especial para el cuidado urinario y pelaje brillante en gatos adultos.',
        precio: 46000,
        precio_promocion: null,
        en_promocion: false,
        mas_vendido: true,
        stock: 12,
        icono: 'bi-box2-heart-fill'
    },
    {
        id_producto: 3,
        id_categoria: 2,
        nombre_producto: 'Champú Dermatológico y Brillo 500ml',
        descripcion: 'Fórmula suave con avena y aloe vera ideal para el baño regular de perros y gatos.',
        precio: 24500,
        precio_promocion: 21000,
        en_promocion: true,
        mas_vendido: false,
        stock: 25,
        icono: 'bi-droplet-half'
    },
    {
        id_producto: 4,
        id_categoria: 3,
        nombre_producto: 'Kit Collar + Correa Ajustable Reforzada',
        descripcion: 'Collar ergonómico acolchado con correa de alta resistencia para paseos seguros.',
        precio: 35000,
        precio_promocion: null,
        en_promocion: false,
        mas_vendido: true,
        stock: 4,
        icono: 'bi-award-fill'
    },
    {
        id_producto: 5,
        id_categoria: 4,
        nombre_producto: 'Suplemento Multivitamínico Mascotas 120ml',
        descripcion: 'Refuerzo de defensas, calcio y energía para mascotas en crecimiento o recuperación.',
        precio: 32000,
        precio_promocion: 28500,
        en_promocion: true,
        mas_vendido: false,
        stock: 15,
        icono: 'bi-capsule-pill'
    }
];

let carrito = JSON.parse(localStorage.getItem('petly_carrito')) || [];

window.cambiarVista = function(nombreVista) {
    document.querySelectorAll('.vista-apartado').forEach(sec => sec.classList.remove('activa'));
    document.getElementById('vista-' + nombreVista)?.classList.add('activa');

    document.querySelectorAll('.nav-link-petly').forEach(link => link.classList.remove('active'));
    document.getElementById('nav-' + nombreVista)?.classList.add('active');

    window.scrollTo({ top: 0, behavior: 'smooth' });
};

function mostrarAlerta(mensaje, tipo = 'success') {
    const contenedor = document.getElementById('contenedorAlertas');
    if (!contenedor) return;
    contenedor.innerHTML = `
        <div class="alert alert-${tipo} alert-dismissible fade show rounded-3 shadow-sm" role="alert">
            <i class="bi bi-check2-circle me-2"></i>${escaparHTML(mensaje)}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
}

// Generar tarjeta de producto con etiquetas de Promoción / Más vendido y selector de cantidad
function crearTarjetaHTML(prod, prefijoId) {
    const precioVigente = precioFinal(prod);
    const inputId = `qty-${prefijoId}-${prod.id_producto}`;

    return `
        <div class="col-sm-6 col-lg-4">
            <div class="product-card">
                <div class="product-img-wrapper">
                    ${prod.en_promocion ? '<span class="badge-promo"><i class="bi bi-tag-fill me-1"></i>PROMOCIÓN</span>' : ''}
                    ${prod.mas_vendido ? '<span class="badge-bestseller"><i class="bi bi-star-fill me-1"></i>Más Vendido del Mes</span>' : ''}
                    <span class="badge-stock">Stock: ${prod.stock}</span>
                    <i class="bi ${prod.icono}" style="font-size: 3.6rem; color: var(--green-primary);"></i>
                </div>
                <div class="p-3 d-flex flex-column flex-grow-1">
                    <h5 class="fw-bold mb-1" style="font-size: 1.08rem;">${escaparHTML(prod.nombre_producto)}</h5>
                    <p class="text-muted small flex-grow-1 mb-2">${escaparHTML(prod.descripcion)}</p>
                    <div class="mb-3">
                        ${prod.en_promocion ? `<span class="price-old">${formatearCOP(prod.precio)}</span>` : ''}
                        <span class="price-current">${formatearCOP(precioVigente)}</span>
                    </div>

                    <!-- Selector de Cantidad (- 1 +) -->
                    <div class="d-flex align-items-center justify-content-between mb-3 pt-2 border-top">
                        <span class="small fw-semibold text-muted">Cantidad:</span>
                        <div class="qty-selector">
                            <button type="button" class="qty-btn" onclick="ajustarInputCantidad('${inputId}', -1, ${prod.stock})">-</button>
                            <input type="number" id="${inputId}" class="qty-input" value="1" min="1" max="${prod.stock}" readonly>
                            <button type="button" class="qty-btn" onclick="ajustarInputCantidad('${inputId}', 1, ${prod.stock})">+</button>
                        </div>
                    </div>

                    <div class="d-flex gap-2">
                        <button class="btn btn-outline-petly btn-sm w-50" onclick="verFichaProducto(${prod.id_producto})">
                            Ver ficha
                        </button>
                        <button class="btn btn-petly-green btn-sm w-50" onclick="agregarConCantidad(${prod.id_producto}, '${inputId}')">
                            <i class="bi bi-cart-plus me-1"></i>Agregar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

window.ajustarInputCantidad = function(inputId, cambio, stockMax) {
    const input = document.getElementById(inputId);
    if (!input) return;
    let valorActual = parseInt(input.value) || 1;
    let nuevoValor = valorActual + cambio;
    if (nuevoValor < 1) nuevoValor = 1;
    if (nuevoValor > stockMax) {
        nuevoValor = stockMax;
        mostrarAlerta(`Solo hay ${stockMax} unidades disponibles en inventario.`, 'warning');
    }
    input.value = nuevoValor;
};

// Filtrar el apartado de Promociones y Mejores Ventas en la página de Inicio
window.filtrarInicio = function(filtro, botonClick) {
    if (botonClick) {
        document.querySelectorAll('#tabsDestacadosInicio button').forEach(b => b.classList.remove('active'));
        botonClick.classList.add('active');
    }
    const contInicio = document.getElementById('contenedorDestacadosInicio');
    if (!contInicio) return;

    let lista = productosCatalogo;
    if (filtro === 'promociones') {
        lista = productosCatalogo.filter(p => p.en_promocion);
    } else if (filtro === 'mas_vendidos') {
        lista = productosCatalogo.filter(p => p.mas_vendido);
    } else {
        lista = productosCatalogo.filter(p => p.en_promocion || p.mas_vendido).slice(0, 3);
    }

    contInicio.innerHTML = lista.map(p => crearTarjetaHTML(p, 'home')).join('');
};

function renderizarCatalogo(listaCatalogo = productosCatalogo) {
    const contCatalogo = document.getElementById('contenedorProductos');
    if (!contCatalogo) return;
    if (listaCatalogo.length === 0) {
        contCatalogo.innerHTML = `<div class="col-12 text-center py-5"><p class="text-muted">No se encontraron productos para esta búsqueda.</p></div>`;
    } else {
        contCatalogo.innerHTML = listaCatalogo.map(p => crearTarjetaHTML(p, 'cat')).join('');
    }
}

window.verFichaProducto = function(idProducto) {
    const prod = productosCatalogo.find(p => p.id_producto === idProducto);
    if (!prod) return;
    const precioVigente = precioFinal(prod);
    const modalInputId = `qty-modal-${prod.id_producto}`;

    document.getElementById('detalleTitulo').textContent = prod.nombre_producto;
    document.getElementById('detalleCuerpo').innerHTML = `
        <div class="text-center mb-3 p-4 rounded-3" style="background: var(--yellow-cornsilk);">
            <i class="bi ${prod.icono}" style="font-size: 3.8rem; color: var(--green-primary);"></i>
        </div>
        <p class="text-muted">${escaparHTML(prod.descripcion)}</p>
        <div class="d-flex justify-content-between align-items-center p-3 rounded-3 mb-3" style="background: #f4f6f0;">
            <span class="fw-semibold">Precio unitario:</span>
            <span class="fs-4 fw-bold" style="color: var(--green-deeper);">${formatearCOP(precioVigente)}</span>
        </div>
        <div class="d-flex justify-content-between align-items-center mb-4">
            <span class="fw-semibold small">Cantidad (Disponibles: ${prod.stock}):</span>
            <div class="qty-selector">
                <button type="button" class="qty-btn" onclick="ajustarInputCantidad('${modalInputId}', -1, ${prod.stock})">-</button>
                <input type="number" id="${modalInputId}" class="qty-input" value="1" min="1" max="${prod.stock}" readonly>
                <button type="button" class="qty-btn" onclick="ajustarInputCantidad('${modalInputId}', 1, ${prod.stock})">+</button>
            </div>
        </div>
        <button class="btn btn-petly-yellow w-100" onclick="agregarConCantidad(${prod.id_producto}, '${modalInputId}')" data-bs-dismiss="modal">
            <i class="bi bi-cart-plus me-1"></i> Agregar al Carrito
        </button>
    `;
    new bootstrap.Modal(document.getElementById('modalDetalleProducto')).show();
};

window.agregarConCantidad = function(idProducto, inputId) {
    const prod = productosCatalogo.find(p => p.id_producto === idProducto);
    if (!prod) return;

    const inputElem = document.getElementById(inputId);
    const cantidadElegida = inputElem ? (parseInt(inputElem.value) || 1) : 1;

    const itemExistente = carrito.find(item => item.id_producto === idProducto);
    const precioVigente = precioFinal(prod);

    if (itemExistente) {
        if (itemExistente.cantidad + cantidadElegida > prod.stock) {
            mostrarAlerta(`Superas el stock disponible (${prod.stock} unidades).`, 'warning');
            return;
        }
        itemExistente.cantidad += cantidadElegida;
    } else {
        carrito.push({
            id_producto: prod.id_producto,
            nombre: prod.nombre_producto,
            precio: precioVigente,
            stockMax: prod.stock,
            cantidad: cantidadElegida
        });
    }

    if (inputElem) inputElem.value = 1;
    actualizarVistaCarrito();
    mostrarAlerta(`Se agregaron ${cantidadElegida} unidad(es) de "${prod.nombre_producto}" al carrito.`);
};

window.cambiarCantidadEnCarrito = function(indice, cambio) {
    const item = carrito[indice];
    if (!item) return;
    const nuevaCant = item.cantidad + cambio;
    if (nuevaCant <= 0) {
        carrito.splice(indice, 1);
    } else if (nuevaCant <= item.stockMax) {
        item.cantidad = nuevaCant;
    } else {
        mostrarAlerta(`Stock máximo alcanzado (${item.stockMax} unidades).`, 'warning');
    }
    actualizarVistaCarrito();
};

function actualizarVistaCarrito() {
    localStorage.setItem('petly_carrito', JSON.stringify(carrito));
    const { unidades, total } = calcularTotalesCarrito(carrito);

    document.getElementById('contadorCarrito').textContent = unidades;
    document.getElementById('totalCarrito').textContent = formatearCOP(total);

    const contenedorLista = document.getElementById('listaCarrito');
    if (carrito.length === 0) {
        contenedorLista.innerHTML = `<p class="text-center text-muted my-4">Tu carrito de compras está vacío.</p>`;
        return;
    }

    contenedorLista.innerHTML = carrito.map((item, idx) => `
        <div class="d-flex flex-wrap justify-content-between align-items-center border-bottom py-3 gap-2">
            <div>
                <h6 class="fw-bold mb-0">${escaparHTML(item.nombre)}</h6>
                <small class="text-muted">${formatearCOP(item.precio)} c/u</small>
            </div>
            <div class="d-flex align-items-center gap-3">
                <div class="qty-selector">
                    <button class="qty-btn" onclick="cambiarCantidadEnCarrito(${idx}, -1)">-</button>
                    <span class="px-2 fw-bold">${item.cantidad}</span>
                    <button class="qty-btn" onclick="cambiarCantidadEnCarrito(${idx}, 1)">+</button>
                </div>
                <span class="fw-bold" style="color: var(--green-deeper); min-width: 105px; text-align: right;">
                    ${formatearCOP(item.precio * item.cantidad)}
                </span>
            </div>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    filtrarInicio('todos');
    renderizarCatalogo();
    actualizarVistaCarrito();

    const inputFecha = document.getElementById('citaFecha');
    if (inputFecha) inputFecha.min = new Date().toISOString().split('T')[0];

    document.getElementById('inputBuscador')?.addEventListener('input', (e) => {
        renderizarCatalogo(filtrarPorTexto(productosCatalogo, e.target.value));
    });

    document.querySelectorAll('#filtrosCategorias button').forEach(boton => {
        boton.addEventListener('click', () => {
            document.querySelectorAll('#filtrosCategorias button').forEach(b => b.classList.remove('active'));
            boton.classList.add('active');
            renderizarCatalogo(filtrarPorCategoria(productosCatalogo, boton.getAttribute('data-categoria')));
        });
    });

    document.getElementById('formAgendarCita')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const mascota = document.getElementById('citaNombreMascota').value;
        const fecha = document.getElementById('citaFecha').value;
        mostrarAlerta(`Cita registrada con éxito para ${mascota} el ${fecha}.`);
        e.target.reset();
    });
});
    
