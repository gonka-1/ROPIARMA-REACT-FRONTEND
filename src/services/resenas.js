import { get, post, del } from './api'

export const listarResenas = () => get('/api/v1/resenas')
export const obtenerPromedio = () => get('/api/v1/resenas/promedio')
export const crearResena = (idUsuario, calificacion, comentario) =>
  post(`/api/v1/resenas/usuario/${idUsuario}`, { calificacion, comentario })
export const eliminarResena = (idResena, idUsuario) =>
  del(`/api/v1/resenas/${idResena}/usuario/${idUsuario}`)
