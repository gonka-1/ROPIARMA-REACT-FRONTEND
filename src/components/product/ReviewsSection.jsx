import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSessionOpcional } from '../../context/SessionContext'
import { listarResenas, obtenerPromedio, crearResena, eliminarResena } from '../../services/resenas'
import { obtenerIdUsuario } from '../../services/usuario'

function formatoFecha(fecha) {
  if (!fecha) return ''
  const [a, m, d] = String(fecha).split('-')
  return d && m && a ? `${d}/${m}/${a}` : fecha
}

// En el backend las reseñas son de la tienda (no de un producto),
// así que aquí se muestran todas las opiniones de los clientes.
export default function ReviewsSection() {
  const user = useSessionOpcional()?.user || null
  const [lista, setLista] = useState([])
  const [promedio, setPromedio] = useState(0)
  const [idUsuario, setIdUsuario] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')

  async function cargar() {
    const [resenas, prom] = await Promise.all([listarResenas(), obtenerPromedio()])
    setLista([...resenas].sort((a, b) => b.idResena - a.idResena))
    setPromedio(prom.promedio || 0)
  }

  useEffect(() => {
    if (!user?.token) {
      setLista([])
      setPromedio(0)
      return
    }
    setCargando(true)
    setError(null)
    cargar()
      .catch(() => setError('No se pudieron cargar las reseñas'))
      .finally(() => setCargando(false))
    obtenerIdUsuario(user).then(setIdUsuario).catch(() => setIdUsuario(null))
  }, [user?.token])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!idUsuario) {
      setError('Solo los clientes registrados pueden dejar reseñas')
      return
    }
    try {
      await crearResena(idUsuario, Number(rating), comment.trim())
      await cargar()
      setRating('5')
      setComment('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleEliminar(idResena) {
    setError(null)
    try {
      await eliminarResena(idResena, idUsuario)
      await cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  const redondeado = Math.round(promedio)
  const estrellasPromedio = '★'.repeat(redondeado) + '☆'.repeat(5 - redondeado)

  return (
    <div className="reviews-section my-5 p-4 bg-white rounded shadow-sm">
      <h4 className="fw-bold mb-3">Opiniones de nuestros clientes</h4>

      {!user ? (
        <p className="mb-0">
          <Link to="/login">Inicia sesión</Link> para ver y dejar opiniones sobre Huerto Hogar.
        </p>
      ) : (
        <>
          <div className="d-flex align-items-center mb-4">
            <div className="display-6 fw-bold me-3 text-rating-number numeros">{promedio.toFixed(1)}</div>
            <div>
              <div className="fs-5 stars-color color-estrellas">{lista.length ? estrellasPromedio : '☆☆☆☆☆'}</div>
              <small className="text-muted"><span>{lista.length}</span> reseñas en total</small>
            </div>
          </div>

          <hr />

          <form onSubmit={handleSubmit} className="mb-4">
            <h6 className="fw-bold">Deja tu comentario</h6>
            <div className="mb-2">
              <label className="form-label mb-1">Calificación:</label>
              <select className="form-select w-auto" required value={rating} onChange={(e) => setRating(e.target.value)}>
                <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                <option value="4">⭐⭐⭐⭐ (4/5)</option>
                <option value="3">⭐⭐⭐ (3/5)</option>
                <option value="2">⭐⭐ (2/5)</option>
                <option value="1">⭐ (1/5)</option>
              </select>
            </div>
            <div className="mb-2">
              <textarea
                className="form-control"
                rows="3"
                placeholder="¿Qué te pareció tu experiencia en Huerto Hogar?"
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              ></textarea>
            </div>
            <button type="submit" className="btn btn-review-submit btn-review">Publicar reseña</button>
          </form>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <div className="d-flex flex-column gap-3">
            {cargando ? (
              <p>Cargando reseñas...</p>
            ) : lista.length === 0 ? (
              <p>Sin opiniones aún.</p>
            ) : (
              lista.map((r) => (
                <div className="tarjeta-resena" key={r.idResena}>
                  <div className="encabezado-resena">
                    <span className="autor-resena">
                      {[r.usuario?.nombre, r.usuario?.apellido].filter(Boolean).join(' ') || 'Cliente'}
                    </span>
                    <span className="estrellas">{'★'.repeat(r.calificacion)}{'☆'.repeat(5 - r.calificacion)}</span>
                  </div>
                  <p className="comentario-texto">{r.comentario}</p>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fecha-resena">{formatoFecha(r.fecha)}</span>
                    {idUsuario && r.usuario?.idUsuario === idUsuario && (
                      <button
                        type="button"
                        className="btn btn-link btn-sm text-danger p-0 text-decoration-none"
                        onClick={() => handleEliminar(r.idResena)}
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  )
}
