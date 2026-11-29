import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession, obtenerNombreUsuario } from '../../context/SessionContext'
import Formulario from '../../components/formulario/Formulario'
import { validarEmail, validarPassword } from '../../utils/validaciones'
import '../../styles/style-usuario.css'
import styles from '../../components/formulario/formulario.module.css'

const API_URL = import.meta.env.VITE_API_URL

const CAMPOS = [
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', placeholder: 'ejemplo@correo.com', requerido: true },
  { nombre: 'password', etiqueta: 'Contraseña', tipo: 'password', placeholder: '••••••••', minLength: 8, requerido: true },
]

export default function UsuarioIngresar() {
  const navigate = useNavigate()
  const { login } = useSession()

  useEffect(() => {
    document.title = 'Ingresar - Huerto Hogar'
  }, [])

  function validar(v) {
    return validarEmail(v.email) || validarPassword(v.password)
  }

     function Principal() {
        console.log("Navegacion principal");
        navigate(`/`);
        
    }

  async function ingresar(v, { mostrarMensaje }) {
    const email = v.email.trim().toLowerCase()

    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: v.password }),
      })

      if (res.status === 401) {
        mostrarMensaje('Correo o contraseña incorrectos', 'danger')
        return
      }
      if (!res.ok) {
        mostrarMensaje('No se pudo iniciar sesión', 'danger')
        return
      }

      const data = await res.json()
      const esAdmin = data.rol === 'ADMIN'

      login({
        nombre: data.nombre,
        email,
        role: esAdmin ? 'admin' : 'user',
        token: data.token,
        expiraEn: data.expiraEn,
      })

      mostrarMensaje(esAdmin ? '¡Bienvenido Administrador!' : '¡Bienvenido de nuevo!', 'success')
      setTimeout(() => navigate(esAdmin ? '/admin/inventario' : '/'), 1500)
    } catch {
      mostrarMensaje('No se pudo conectar con el servidor', 'danger')
    }
  }

  return (
    <div className="container my-5 d-flex justify-content-center align-items-center" style={{ minHeight: '65vh' }}>
      <div className="w-100" style={{ maxWidth: '450px' }}>
        {/* Contenedor tipo Tarjeta */}
        <div className="card border-0 shadow-sm p-4 p-md-6 rounded-4 bg-white">
          <div className="text-center mb-4">
            <h2 className="fw-bold text-dark m-0">Ingresar</h2>
            <p className="text-muted small mt-1">Inicia sesión en tu cuenta de Huerto Hogar</p>
          </div>

          <Formulario
            campos={CAMPOS}
            validar={validar}
            onEnviar={ingresar}
            msgRequeridos="Por favor, ingresa tu correo y contraseña para ingresar"
            textoBoton="Ingresar"
            claseEtiqueta="form-label fw-semibold text-dark small"
            claseContenedorBoton="mb-3"
            claseBoton="w-100 py-2 fs-6 fw-bold"
          />

          <button className={`btn ${styles.boton} w-80 py-2 fs-6 fw-bold`} onClick={Principal}>Volver</button>
        
        </div>
      </div>
    </div>
  )
}
