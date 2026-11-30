import { get } from "./api";

export const listarProductos = () => get("/api/v1/productos");
export const buscarProducto = (id) => get(`/api/v1/productos/${id}`);
export const listarProductosPorCategoria = (idCategoria) => get(`/api/v1/productos/categoria/${idCategoria}`);