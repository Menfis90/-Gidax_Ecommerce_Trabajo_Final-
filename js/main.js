
import { mostrarProductos, filtrarProductos } from "./productos.js";
import { inicializarCarrito } from "./carrito.js";

// Variable donde almacenaremos los productos
let productos = [];

// Seleccionamos los elementos del buscador y los filtros
const buscador = document.getElementById("search-input");
const filtroCategoria = document.getElementById("category-filter");
const mensajeSinProductos = document.getElementById("no-products-message");

// Seleccionamos el botón y la sección del carrito
const botonCarrito = document.getElementById("cart-button");
const seccionCarrito = document.getElementById("cart-section");

// Mostrar el carrito al presionar el botón
botonCarrito.addEventListener("click", () => {
    seccionCarrito.hidden = false;

    seccionCarrito.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

// Función para aplicar los filtros
function aplicarFiltros() {

    const productosFiltrados = filtrarProductos(
        productos,
        buscador.value,
        filtroCategoria.value
    );

    mostrarProductos(productosFiltrados);

    mensajeSinProductos.hidden = productosFiltrados.length > 0;
}

// Detectamos los cambios del usuario
buscador.addEventListener("input", aplicarFiltros);
filtroCategoria.addEventListener("change", aplicarFiltros);

// Actualizar catálogo cuando cambia el carrito
document.addEventListener("carritoActualizado", aplicarFiltros);

// Función para cargar los productos desde el JSON
async function cargarProductos() {

    // Deshabilitamos los controles mientras cargan los productos
    buscador.disabled = true;
    filtroCategoria.disabled = true;

    try {
        const respuesta = await fetch("data/productos.json");

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los productos");
        }

        productos = await respuesta.json();

        // Mostramos los productos del catálogo
        aplicarFiltros();

        // Inicializamos el carrito
        inicializarCarrito(productos);

    } catch (error) {
        mensajeSinProductos.textContent =
            "No se pudieron cargar los productos. Intentá nuevamente más tarde.";

        mensajeSinProductos.hidden = false;

    } finally {
        // Habilitamos los controles al finalizar la carga
        buscador.disabled = false;
        filtroCategoria.disabled = false;
    }
}

// Ejecutamos la función
cargarProductos();
