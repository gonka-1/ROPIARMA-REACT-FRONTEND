import { get, post, del } from './api'

export const listarUbicacionesUsuario = (idUsuario) => get(`/api/v1/ubicaciones/usuario/${idUsuario}`)
export const crearUbicacion = (idUsuario, datos) => post(`/api/v1/ubicaciones/usuario/${idUsuario}`, datos)
export const eliminarUbicacion = (idUbicacion, idUsuario) =>
  del(`/api/v1/ubicaciones/${idUbicacion}/usuario/${idUsuario}`)

// Costo de envío según la región (se guarda en la ubicación al crearla).
// Ajusten estos valores si el equipo define otros.
export function calcularCostoEnvio(region) {
  return region === 'Metropolitana' ? 0 : 3500
}
