import { createContext, useContext, useEffect } from 'react'
import { useLocalStorageState } from '../hooks/useLocalStorageState'

import { guardarToken, cerrarSesion } from '../auth/auth'

const SessionContext = createContext(null)

export function obtenerNombreUsuario(email, nombre) {
  if (nombre && nombre.trim()) return nombre.trim()
  const usuario = email.split('@')[0] || email
  return usuario
    .replace(/[._-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ')
}

export function SessionProvider({ children }) {
  const [guardado, setUser] = useLocalStorageState('sesion', null)

    // sesión válida solo si tiene token y no ha vencido
    const user =
    guardado && guardado.token && !(guardado.expiraEnMs && Date.now() > guardado.expiraEnMs)
      ? guardado
      : null

    // cierra la sesión sola cuando el token vence
    useEffect(() => {
      if (!guardado || !guardado.expiraEnMs) return
      const restante = guardado.expiraEnMs - Date.now()
      if (restante <= 0) {
        setUser(null)
        return
      }
      const t = setTimeout(() => setUser(null), restante)
      return () => clearTimeout(t)
      }, [guardado])

    function login(datos) {
          if (datos.token) {
            guardarToken(datos.token)
          }
          setUser({
            ...datos,
            expiraEnMs: datos.expiraEn ? Date.now() + datos.expiraEn * 1000 : null,
          })
    }

    function logout() {
      cerrarSesion()
      setUser(null)
    }


  function saveTempRegistration(datos) {
    sessionStorage.setItem('registro', JSON.stringify(datos))
  }

  function getTempRegistration() {
    const raw = sessionStorage.getItem('registro')
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }

  function clearTempRegistration() {
    sessionStorage.removeItem('registro')
  }

  const value = {
    user,
    login,
    logout,
    saveTempRegistration,
    getTempRegistration,
    clearTempRegistration,
  }

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

// igual que useSession pero devuelve null si no hay <SessionProvider> (útil en tests)
export function useSessionOpcional() {
  return useContext(SessionContext)
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession debe usarse dentro de <SessionProvider>')
  return ctx
}
