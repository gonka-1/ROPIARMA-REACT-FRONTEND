import { get, post, put } from './api'

// ---- Boletas ----
export const generarBoleta = (idCarrito) => post(`/api/v1/boletas/carrito/${idCarrito}`)
export const listarBoletasUsuario = (idUsuario) => get(`/api/v1/boletas/usuario/${idUsuario}`)
export const listarDetallesBoleta = (idBoleta) => get(`/api/v1/detalles-boleta/boleta/${idBoleta}`)

// ---- Pagos ----
export const registrarPago = (idBoleta, metodoPago) =>
  post(`/api/v1/pagos/boleta/${idBoleta}`, undefined, { metodoPago })
export const aprobarPago = (idPago) => put(`/api/v1/pagos/${idPago}/aprobar`)

// ---- Envíos ----
export const crearEnvio = (idBoleta) => post(`/api/v1/envios/boleta/${idBoleta}`)
export const buscarEnvioPorCodigo = (codigo) =>
  get(`/api/v1/envios/seguimiento/${encodeURIComponent(codigo)}`)
export const listarEnviosBoleta = (idBoleta) => get(`/api/v1/envios/boleta/${idBoleta}`)

// Flujo completo de compra:
// carrito -> boleta (descuenta stock) -> pago -> aprobar pago (boleta PAGADA) -> envío
export async function realizarCompra(idCarrito, metodoPago) {
  const boleta = await generarBoleta(idCarrito)
  const pago = await registrarPago(boleta.idBoleta, metodoPago)
  // no hay pasarela de pago real, así que el pago se aprueba al tiro
  await aprobarPago(pago.idPago)
  const envio = await crearEnvio(boleta.idBoleta)
  return { boleta, pago, envio }
}
