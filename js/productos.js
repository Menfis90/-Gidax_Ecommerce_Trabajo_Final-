
import {
    agregarAlCarrito,
    obtenerCantidadEnCarrito
} from "./carrito.js";

const contenedorProductos = document.getElementById("products-container");

// Función para mostrar los productos en pantalla
export function mostrarProductos(listaProductos) {

    contenedorProductos.innerHTML = "";

    listaProductos.forEach((producto) => {

        // Calculamos el stock restante
        const stockDisponible = producto.stock -
            obtenerCantidadEnCarrito(producto.id);

        const tarjetaProducto = document.createElement("article");
        tarjetaProducto.classList.add("product-card");

        tarjetaProducto.innerHTML = `
            <span class="product-category">${producto.categoria}</span>

            <img
                class="product-image"
                src="${producto.imagen}"
                alt="${producto.nombre}"
            >

            <h3 class="product-name">${producto.nombre}</h3>

            <p class="product-description">
                ${producto.descripcion}
            </p>

            <p class="product-price">
                ${producto.precio.toLocaleString("es-AR", {
                    style: "currency",
                    currency: "ARS",
                    maximumFractionDigits: 0
                })}
            </p>

            <p class="product-stock">
                Stock disponible: ${stockDisponible}
            </p>

            <button
                class="add-to-cart-button"
                data-id="${producto.id}"
                ${stockDisponible === 0 ? "disabled" : ""}
            >
                ${stockDisponible === 0 ? "Sin stock" : "Agregar al carrito"}
            </button>
        `;

        contenedorProductos.appendChild(tarjetaProducto);

        const botonAgregar = tarjetaProducto.querySelector(".add-to-cart-button");

        botonAgregar.addEventListener("click", () => {
            agregarAlCarrito(producto.id);
        });
    });
}

// Función para filtrar productos por nombre y categoría
export function filtrarProductos(listaProductos, textoBusqueda, categoriaSeleccionada) {

    const texto = textoBusqueda.toLowerCase().trim();

    return listaProductos.filter(({ nombre, categoria }) => {

        const coincideNombre = nombre.toLowerCase().includes(texto) ||
            categoria.toLowerCase().includes(texto);

        const coincideCategoria = categoriaSeleccionada === "todos" ||
            categoria === categoriaSeleccionada;

        return coincideNombre && coincideCategoria;
    });
}
