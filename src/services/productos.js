import { get } from "./api";

export const listarProductos = () => get("/api/v1/productos");
export const buscarProducto = (id) => get(`/api/v1/productos/${id}`);
