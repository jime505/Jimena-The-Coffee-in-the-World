
const CODIGO_ADMIN = "ADMIN2026";
const PASS_ADMIN = "1234";

let catalogo = [];
let carrito = {};
let usuarioActual = null;
let categoriaActual = 'producto';
let flujoActual = '';
let datosTransaccionTemp = {};

// NAVEGACION
function mostrarVista(idVista) {
    document.querySelectorAll('.vista').forEach(v => v.classList.add('hidden'));
    document.getElementById(idVista).classList.remove('hidden');
}

function toggleRegistro() {
    document.getElementById('form-registro-cliente').classList.toggle('hidden');
}

function cerrarSesion() {
    usuarioActual = null;
    carrito = {};
    document.getElementById('btn-cerrar-sesion').classList.add('hidden');
    mostrarVista('vista-inicio');
}

// AUTENTICACION
document.getElementById('form-registro-cliente').addEventListener('submit', async function(e) {
    e.preventDefault();
    const payload = {
        nombre: document.getElementById('reg-nombre').value,
        telefono: document.getElementById('reg-telefono').value,
        direccion: document.getElementById('reg-direccion').value,
        email: document.getElementById('reg-email').value,
        pass: document.getElementById('reg-pass').value
    };

    const res = await fetch('api/auth.php?accion=registro', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
    const data = await res.json();
    alert(data.mensaje);
    if (data.status === 'ok') {
        this.reset();
        toggleRegistro();
    }
});

document.getElementById('form-login-cliente').addEventListener('submit', async function(e) {
    e.preventDefault();
    const payload = {
        email: document.getElementById('login-cli-email').value,
        pass: document.getElementById('login-cli-pass').value
    };

    const res = await fetch('api/auth.php?accion=login_cliente', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (data.status === 'ok') {
        usuarioActual = data.cliente;
        document.getElementById('saludo-cliente').textContent = `Hola, ${usuarioActual.nombre}`;
        document.getElementById('btn-cerrar-sesion').classList.remove('hidden');
        await cargarCatalogoDB();
        mostrarVista('vista-cliente');
    } else {
        alert(data.mensaje);
    }
});

document.getElementById('form-login-admin').addEventListener('submit', async function(e) {
    e.preventDefault();
    if (document.getElementById('admin-codigo').value === CODIGO_ADMIN &&
        document.getElementById('admin-pass').value === PASS_ADMIN) {
        document.getElementById('btn-cerrar-sesion').classList.remove('hidden');
        await renderizarTablaClientes();
        mostrarVista('vista-admin');
    } else {
        alert("Código empresarial o contraseña incorrectos.");
    }
});

// PANEL ADMINISTRADOR
async function renderizarTablaClientes() {
    const res = await fetch('api/auth.php?accion=listar_clientes');
    const clientes = await res.json();
    const tbody = document.querySelector('#tabla-clientes tbody');
    tbody.innerHTML = '';

    clientes.forEach(cli => {
        const aprobado = cli.aprobado == 1;
        tbody.innerHTML += `
            <tr>
                <td>${cli.nombre}</td>
                <td>${cli.telefono}</td>
                <td>${cli.direccion}</td>
                <td>${cli.email}</td>
                <td><span class="${aprobado ? 'badge-aprobado' : 'badge-pendiente'}">${aprobado ? 'Aprobado' : 'Pendiente'}</span></td>
                <td>${!aprobado ? `<button class="btn-primary" onclick="aprobarCliente(${cli.id})">Aprobar</button>` : '✔️ Activo'}</td>
            </tr>
        `;
    });
}

async function aprobarCliente(id) {
    await fetch('api/auth.php?accion=aprobar_cliente', {
        method: 'POST',
        body: JSON.stringify({ id })
    });
    renderizarTablaClientes();
}

document.getElementById('form-agregar-oferta').addEventListener('submit', async function(e) {
    e.preventDefault();
    const payload = {
        tipo: document.getElementById('oferta-tipo').value,
        nombre: document.getElementById('oferta-nombre').value,
        gramos: document.getElementById('oferta-gramos').value,
        precio: parseFloat(document.getElementById('oferta-precio').value),
        img: document.getElementById('oferta-img').value
    };

    await fetch('api/oferta.php?accion=agregar', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
    alert("Oferta guardada en la base de datos.");
    this.reset();
});

// CATALOGO Y CARRITO
async function cargarCatalogoDB() {
    const res = await fetch('api/oferta.php?accion=listar');
    catalogo = await res.json();
    renderizarCatalogo(categoriaActual);
}

function filtrarCatalogo(tipo, btn) {
    categoriaActual = tipo;
    document.querySelectorAll('.btn-cat').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderizarCatalogo(tipo);
}

function renderizarCatalogo(tipo) {
    const grid = document.getElementById('grid-catalogo');
    grid.innerHTML = '';

    catalogo.filter(item => item.tipo === tipo).forEach(item => {
        const cantActual = carrito[item.id] || 0;
        const precioNum = parseFloat(item.precio);
        grid.innerHTML += `
            <div class="product-card">
                <img src="${item.img}" alt="${item.nombre}">
                <div class="product-info">
                    <div>
                        <h3>${item.nombre}</h3>
                        <p class="product-grams">${item.gramos}</p>
                        <p class="product-price">$${precioNum.toLocaleString()}</p>
                    </div>
                    <div class="qty-selector">
                        <span>Cantidad:</span>
                        <input type="number" min="0" value="${cantActual}" onchange="actualizarCantidad(${item.id}, this.value)">
                    </div>
                </div>
            </div>
        `;
    });
}

function actualizarCantidad(id, cantidad) {
    const cant = parseInt(cantidad) || 0;
    if (cant > 0) carrito[id] = cant;
    else delete carrito[id];
    calcularTotal();
}

function calcularTotal() {
    let total = 0;
    for (const [id, cant] of Object.entries(carrito)) {
        const item = catalogo.find(p => p.id == id);
        if (item) total += parseFloat(item.precio) * cant;
    }
    document.getElementById('total-seleccionado').textContent = `$${total.toLocaleString()}`;
    return total;
}

// VENTAS, RESERVAS Y CONSULTAS
function iniciarProceso(tipo) {
    const total = calcularTotal();
    if (total === 0) return alert("Selecciona al menos un producto o servicio.");
    flujoActual = tipo;

    if (tipo === 'venta') {
        generarFacturaPrevia();
        document.getElementById('modal-factura').classList.remove('hidden');
    } else {
        abrirFormularioDatos('reserva');
    }
}

function generarFacturaPrevia() {
    const tbody = document.getElementById('detalle-factura-body');
    tbody.innerHTML = '';
    let total = 0;

    for (const [id, cant] of Object.entries(carrito)) {
        const item = catalogo.find(p => p.id == id);
        const precio = parseFloat(item.precio);
        const subtotal = precio * cant;
        total += subtotal;
        tbody.innerHTML += `<tr><td>${item.nombre}</td><td>${cant}</td><td>$${precio.toLocaleString()}</td><td>$${subtotal.toLocaleString()}</td></tr>`;
    }
    document.getElementById('factura-total-valor').textContent = `$${total.toLocaleString()}`;
}

function abrirFormularioDatos(tipo) {
    cerrarModales();
    document.getElementById('titulo-form-datos').textContent = tipo === 'venta' ? 'Formulario de Venta' : 'Formulario de Reserva';
    if (usuarioActual) {
        document.getElementById('trans-nombre').value = usuarioActual.nombre;
        document.getElementById('trans-email').value = usuarioActual.email;
        document.getElementById('trans-telefono').value = usuarioActual.telefono;
    }
    document.getElementById('modal-formulario-datos').classList.remove('hidden');
}

document.getElementById('form-datos-transaccion').addEventListener('submit', async function(e) {
    e.preventDefault();
    const total = calcularTotal();
    const resumenProductos = Object.entries(carrito).map(([id, cant]) => {
        const item = catalogo.find(p => p.id == id);
        return `${item.nombre} (x${cant})`;
    }).join(', ');

    datosTransaccionTemp = {
        tipo: flujoActual,
        nombre: document.getElementById('trans-nombre').value,
        documento: document.getElementById('trans-documento').value,
        email: document.getElementById('trans-email').value,
        telefono: document.getElementById('trans-telefono').value,
        fecha_uso: document.getElementById('trans-fecha').value,
        medio_contacto: document.getElementById('trans-contacto').value,
        detalle_productos: resumenProductos,
        total: total,
        valor_reserva: flujoActual === 'reserva' ? total * 0.50 : 0,
        valor_abono: flujoActual === 'reserva' ? total * 0.30 : 0,
        medio_pago: 'Reserva (Abono 30%)'
    };

    cerrarModales();

    if (flujoActual === 'venta') {
        document.getElementById('pago-total-final').textContent = `$${total.toLocaleString()}`;
        document.getElementById('modal-medios-pago').classList.remove('hidden');
    } else {
        await guardarTransaccionDB(datosTransaccionTemp);
        mostrarTiqueteReserva(datosTransaccionTemp);
    }
});

async function finalizarPago(medio) {
    datosTransaccionTemp.medio_pago = medio;
    await guardarTransaccionDB(datosTransaccionTemp);
    alert(`¡Venta registrada en la base de datos! Pago realizado con ${medio}.`);
    carrito = {};
    calcularTotal();
    renderizarCatalogo(categoriaActual);
    cerrarModales();
}

async function guardarTransaccionDB(payload) {
    await fetch('api/operaciones.php?accion=transaccion', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
}

function mostrarTiqueteReserva(datos) {
document.getElementById('res-cliente-nombre').textContent = datos.nombre;
document.getElementById('res-fecha-uso').textContent = datos.fecha_uso;
document.getElementById('res-medio-contacto').textContent = datos.medio_contacto;
document.getElementById('res-lista-productos').innerHTML = `<p>${datos.detalle_productos}</p>`;
document.getElementById('res-total-factura').textContent = `$${datos.total.toLocaleString()}`;
    document.getElementById('res-valor-reservar').textContent = `$${datos.valor_reserva.toLocaleString()}`;
    document.getElementById('res-valor-abonar').textContent = `$${datos.valor_abono.toLocaleString()}`;
document.getElementById('modal-tiquete-reserva').classList.remove('hidden');
carrito = {};
calcularTotal();
renderizarCatalogo(categoriaActual);
}
document.getElementById('form-consultas').addEventListener('submit', async function(e) {
e.preventDefault();
const payload = {
nombre: document.getElementById('cons-nombre').value,
telefono: document.getElementById('cons-telefono').value,
email: document.getElementById('cons-email').value,
detalle: document.getElementById('cons-detalle').value
};
await fetch('api/operaciones.php?accion=consulta', {
method: 'POST',
body: JSON.stringify(payload)
});
alert("Consulta guardada en la base de datos.");
this.reset();
mostrarVista('vista-inicio');
});
function cerrarModales() {
document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
}
function imprimirElemento() {
window.print();
}
async function registrarCliente() {
    const nombre = document.getElementById('reg-nombre').value.trim();
    const telefono = document.getElementById('reg-telefono').value.trim();
    const direccion = document.getElementById('reg-direccion').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const pass = document.getElementById('reg-pass').value.trim();

    if (!nombre || !telefono || !direccion || !email || !pass) {
        alert("Por favor completa todos los campos del registro.");
        return;
    }

    try {
        const res = await fetch('api/auth.php?accion=registro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, telefono, direccion, email, pass })
        });
        const texto = await res.text();
        const data = JSON.parse(texto);
        alert(data.mensaje);
        if (data.status === 'ok') {
            document.getElementById('form-registro-cliente').reset();
            toggleRegistro();
        }
    } catch (err) {
        alert("Error al conectar con el servidor: " + err.message);
    }
}
