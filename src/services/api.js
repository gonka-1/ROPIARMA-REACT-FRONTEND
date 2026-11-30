import { getToken } from '../auth/auth'

const API_URL = import.meta.env.VITE_API_URL ?? ''

export function obtenerToken() {
  const token = getToken()
  if (token) return token

  try {
    const sesion = JSON.parse(localStorage.getItem('sesion'))
    return sesion?.token || null
  } catch {
    return null
  }
}

// arma la query string a partir de un objeto: { cantidad: 2 } -> ?cantidad=2
function armarQuery(params) {
  if (!params) return ''
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) qs.append(k, v)
  })
  const texto = qs.toString()
  return texto ? `?${texto}` : ''
}

// error con el status HTTP para poder distinguir 401, 404, etc.
export class ApiError extends Error {
  constructor(status, mensaje) {
    super(mensaje)
    this.status = status
  }
}

async function solicitud(metodo, ruta, { body, params } = {}) {
  const token = obtenerToken()
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const respuesta = await fetch(`${API_URL}${ruta}${armarQuery(params)}`, {
    method: metodo,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`
    try {
      const datos = await respuesta.json()
      if (datos?.mensaje) mensaje = datos.mensaje
    } catch {
      // la respuesta no trae cuerpo
    }
    throw new ApiError(respuesta.status, mensaje)
  }

  // 204 No Content (DELETE) no trae cuerpo
  if (respuesta.status === 204) return null
  const texto = await respuesta.text()
  return texto ? JSON.parse(texto) : null
}

export const get = (ruta, params) => solicitud('GET', ruta, { params })
export const post = (ruta, body, params) => solicitud('POST', ruta, { body, params })
export const put = (ruta, body, params) => solicitud('PUT', ruta, { body, params })
export const del = (ruta) => solicitud('DELETE', ruta)
