
// Recuperar el carrito guardado de forma segura
let carrito = [];

try {
    const carritoGuardado = JSON.parse(localStorage.getItem("carrito"));
    carrito = Array.isArray(carritoGuardado) ? carritoGuardado : [];
} catch (error) {
    carrito = [];
    localStorage.removeItem("carrito");
}

let productosDisponibles = [];

// Función para guardar el carrito
function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));

    // Avisamos que el carrito cambió
    document.dispatchEvent(new Event("carritoActualizado"));
}

// Función para formatear precios
function formatearPrecio(precio) {
    return precio.toLocaleString("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    });
}

// Obtener la cantidad de un producto que está en el carrito
export function obtenerCantidadEnCarrito(idProducto) {
    const producto = carrito.find(
        (item) => item.id === idProducto
    );

    return producto ? producto.cantidad : 0;
}

// Función para agregar productos al carrito
export function agregarAlCarrito(idProducto) {

    const producto = productosDisponibles.find(
        (item) => item.id === idProducto
    );

    if (!producto) return;

    const productoEnCarrito = carrito.find(
        (item) => item.id === idProducto
    );

    const cantidadActual = productoEnCarrito
        ? productoEnCarrito.cantidad
        : 0;

    if (cantidadActual >= producto.stock) {
        Swal.fire({
            icon: "warning",
            title: "Stock insuficiente",
            text: `Solo hay ${producto.stock} unidades disponibles.`
        });

        return;
    }

    if (productoEnCarrito) {
        productoEnCarrito.cantidad++;
    } else {
        carrito.push({
            id: idProducto,
            cantidad: 1
        });
    }

    guardarCarrito();
    actualizarContador();
    mostrarCarrito();
}

// Función para actualizar el contador
function actualizarContador() {

    const contador = document.getElementById("cart-counter");

    const cantidadTotal = carrito.reduce(
        (total, producto) => total + producto.cantidad,
        0
    );

    contador.textContent = cantidadTotal;
}

// Función para mostrar los productos del carrito
function mostrarCarrito() {

    const contenedorCarrito = document.getElementById("cart-items");
    const subtotalElemento = document.getElementById("cart-subtotal");
    const totalElemento = document.getElementById("cart-total");

    contenedorCarrito.innerHTML = "";

    let subtotal = 0;

    // Si el carrito está vacío, mostramos un mensaje
    if (carrito.length === 0) {

        contenedorCarrito.innerHTML = `
            <div class="empty-cart">
                <span class="empty-cart-icon">🛒</span>

                <h3>Tu carrito está vacío</h3>

                <p>
                    Todavía no agregaste productos.
                    Explorá nuestro catálogo y encontrá lo que necesitás.
                </p>

                <button type="button" id="continue-shopping-button">
                    Ver productos
                </button>
            </div>
        `;

        subtotalElemento.textContent = formatearPrecio(0);
        totalElemento.textContent = formatearPrecio(0);

        actualizarContador();

        // Botón para volver al catálogo
        const botonContinuar = document.getElementById("continue-shopping-button");

        botonContinuar.addEventListener("click", () => {
            document.querySelector(".catalog").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

        return;
    }

    // Recorremos los productos del carrito
    carrito.forEach((productoCarrito) => {

        const producto = productosDisponibles.find(
            (item) => item.id === productoCarrito.id
        );

        if (!producto) return;

        const precioTotal = producto.precio * productoCarrito.cantidad;

        subtotal += precioTotal;

        const elemento = document.createElement("div");
        elemento.classList.add("cart-item");

        elemento.innerHTML = `
            <h3>${producto.nombre}</h3>

            <p>Precio: ${formatearPrecio(producto.precio)}</p>

            <p>Cantidad: ${productoCarrito.cantidad}</p>

            <p>Subtotal: ${formatearPrecio(precioTotal)}</p>

            <button type="button" class="cart-quantity-button"
                data-accion="restar" data-id="${producto.id}">
                -
            </button>

            <button type="button" class="cart-quantity-button"
                data-accion="sumar" data-id="${producto.id}"
                ${productoCarrito.cantidad >= producto.stock ? "disabled" : ""}>
                +
            </button>

            <button type="button" class="cart-remove-button"
                data-accion="eliminar" data-id="${producto.id}">
                Eliminar
            </button>

            <p class="product-stock">
                Stock disponible: ${producto.stock - productoCarrito.cantidad}
            </p>
        `;

        contenedorCarrito.appendChild(elemento);
    });

    subtotalElemento.textContent = formatearPrecio(subtotal);
    totalElemento.textContent = formatearPrecio(subtotal);

    actualizarContador();
}

// Función para vaciar el carrito
function vaciarCarrito() {

    if (carrito.length === 0) {
        Swal.fire({
            icon: "info",
            title: "Carrito vacío",
            text: "No hay productos para eliminar."
        });

        return;
    }

    Swal.fire({
        title: "¿Vaciar carrito?",
        text: "Se eliminarán todos los productos agregados.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, vaciar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#d33"
    }).then((resultado) => {

        if (resultado.isConfirmed) {

            carrito = [];

            guardarCarrito();
            mostrarCarrito();

            Swal.fire({
                title: "Carrito vacío",
                text: "Se eliminaron todos los productos.",
                icon: "success",
                confirmButtonColor: "#3979e8"
            });
        }
    });
}

// Función para finalizar la compra
function finalizarCompra() {

    if (carrito.length === 0) {
        Swal.fire({
            icon: "info",
            title: "Carrito vacío",
            text: "Agregá productos antes de finalizar la compra."
        });

        return;
    }

    const productosComprados = carrito.map((item) => {

        const producto = productosDisponibles.find(
            (producto) => producto.id === item.id
        );

        return {
            nombre: producto.nombre,
            cantidad: item.cantidad,
            precio: producto.precio,
            subtotal: producto.precio * item.cantidad
        };
    });

    const totalCompra = productosComprados.reduce(
        (total, producto) => total + producto.subtotal,
        0
    );

    const resumenCompra = productosComprados.map((producto) => `
        <div style="text-align: left; margin-bottom: 12px;">
            <strong>${producto.nombre}</strong>
            <br>
            Cantidad: ${producto.cantidad}
            <br>
            Precio unitario: ${formatearPrecio(producto.precio)}
            <br>
            Subtotal: ${formatearPrecio(producto.subtotal)}
        </div>
    `).join("");

    Swal.fire({
        title: "¿Confirmar compra?",
        html: `
            <p>Revisá los productos de tu compra:</p>
            <hr>
            ${resumenCompra}
            <hr>
            <h3>Total: ${formatearPrecio(totalCompra)}</h3>
        `,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Confirmar compra",
        cancelButtonText: "Seguir comprando",
        confirmButtonColor: "#3979e8"
    }).then((resultado) => {

        if (resultado.isConfirmed) {

            carrito = [];

            guardarCarrito();
            mostrarCarrito();

            Swal.fire({
                icon: "success",
                title: "¡Compra realizada!",
                html: `
                    <p>Tu compra se realizó correctamente.</p>
                    <h3>Total pagado: ${formatearPrecio(totalCompra)}</h3>
                    <p>¡Gracias por elegir GIDAX!</p>
                `,
                confirmButtonColor: "#3979e8"
            });
        }
    });
}

// Función para inicializar el carrito
export function inicializarCarrito(listaProductos) {

    productosDisponibles = listaProductos;

    // Validamos los productos recuperados del almacenamiento
    carrito = carrito
        .filter((item) => {

            const producto = productosDisponibles.find(
                (producto) => producto.id === item.id
            );

            return producto &&
                Number.isInteger(item.cantidad) &&
                item.cantidad > 0;
        })
        .map((item) => {

            const producto = productosDisponibles.find(
                (producto) => producto.id === item.id
            );

            return {
                ...item,
                cantidad: Math.min(item.cantidad, producto.stock)
            };
        })
        .filter((item) => item.cantidad > 0);

    guardarCarrito();

    actualizarContador();
    mostrarCarrito();

    const contenedorCarrito = document.getElementById("cart-items");
    const botonVaciar = document.getElementById("clear-cart-button");
    const botonFinalizar = document.getElementById("checkout-button");

    contenedorCarrito.addEventListener("click", (evento) => {

        const boton = evento.target.closest("button");

        if (!boton) return;

        const idProducto = Number(boton.dataset.id);
        const accion = boton.dataset.accion;

        const productoCarrito = carrito.find(
            (item) => item.id === idProducto
        );

        const producto = productosDisponibles.find(
            (item) => item.id === idProducto
        );

        if (!productoCarrito || !producto) return;

        if (accion === "sumar") {

            if (productoCarrito.cantidad >= producto.stock) {
                Swal.fire({
                    icon: "warning",
                    title: "Stock insuficiente",
                    text: `Solo hay ${producto.stock} unidades disponibles.`
                });

                return;
            }

            productoCarrito.cantidad++;
        }

        if (accion === "restar") {

            productoCarrito.cantidad--;

            if (productoCarrito.cantidad <= 0) {
                carrito = carrito.filter(
                    (item) => item.id !== idProducto
                );
            }
        }

        if (accion === "eliminar") {
            carrito = carrito.filter(
                (item) => item.id !== idProducto
            );
        }

        guardarCarrito();
        mostrarCarrito();
    });

    botonVaciar.addEventListener("click", vaciarCarrito);
    botonFinalizar.addEventListener("click", finalizarCompra);
}
