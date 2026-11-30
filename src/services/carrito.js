import { get, post, put, del } from './api'

// ---- Carrito ----
export const obtenerCarritoActual = (idUsuario) => get(`/api/v1/carritos/usuario/${idUsuario}/actual`)

// ---- Detalle de carrito ----
export const listarDetalles = (idCarrito) => get(`/api/v1/detalles-carrito/carrito/${idCarrito}`)
export const agregarDetalle = (idCarrito, idProducto, cantidad) =>
  post(`/api/v1/detalles-carrito/carrito/${idCarrito}`, undefined, { idProducto, cantidad })
export const actualizarDetalle = (idDetalle, cantidad) =>
  put(`/api/v1/detalles-carrito/${idDetalle}`, undefined, { cantidad })
export const eliminarDetalle = (idDetalle) => del(`/api/v1/detalles-carrito/${idDetalle}`)
export const vaciarCarrito = (idCarrito) => del(`/api/v1/detalles-carrito/carrito/${idCarrito}`)
