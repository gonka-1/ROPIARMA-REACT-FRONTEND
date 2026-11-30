import { get } from './api'

// El login todavía no devuelve el id del usuario.
// Si la sesión lo trae (idUsuario o id) se usa directo; si no, se busca
// al cliente por su email en /api/usuarios/clientes y se guarda en caché.
export async function obtenerIdUsuario(user) {
  if (!user) return null
  if (user.idUsuario) return user.idUsuario
  if (typeof user.id === 'number') return user.id

  const claveCache = `idUsuario:${user.email}`
  const enCache = sessionStorage.getItem(claveCache)
  if (enCache) return Number(enCache)

  const clientes = await get('/api/usuarios/clientes')
  const encontrado = clientes.find(
    (c) => (c.email || '').toLowerCase() === (user.email || '').toLowerCase()
  )
  if (!encontrado) return null

  sessionStorage.setItem(claveCache, String(encontrado.idUsuario))
  return encontrado.idUsuario
}
