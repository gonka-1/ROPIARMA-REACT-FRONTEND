import { useEffect, useState } from 'react'
import { UBICACIONES } from '../../data/ubicaciones'
import {
  listarUbicacionesUsuario,
  crearUbicacion,
  eliminarUbicacion,
  calcularCostoEnvio,
} from '../../services/ubicaciones'

function formatoPrecio(valor) {
  return '$' + (valor || 0).toLocaleString('es-CL')
}

function comunasDeRegion(region) {
  if (!region || !UBICACIONES[region]) return []
  return Object.values(UBICACIONES[region]).flat().sort((a, b) => a.localeCompare(b))
}

// Lista las direcciones de despacho del usuario (entidad Ubicacion)
// y permite agregar o eliminar. Avisa al padre cuál está seleccionada.
export default function DireccionEnvio({ idUsuario, user, seleccionada, onSeleccionar }) {
  const [direcciones, setDirecciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState({ region: '', comuna: '', direccion: '' })

  useEffect(() => {
    if (!idUsuario) return
    setCargando(true)
    listarUbicacionesUsuario(idUsuario)
      .then((lista) => {
        setDirecciones(lista)
        if (lista.length > 0 && !seleccionada) onSeleccionar(lista[lista.length - 1])
        if (lista.length === 0) {
          // precarga el formulario con la dirección del registro
          setMostrarForm(true)
          const region = UBICACIONES[user?.region] ? user.region : ''
          setForm({
            region,
            comuna: user?.comuna || '',
            direccion: user?.calle ? `${user.calle}${user.numeracion ? ' ' + user.numeracion : ''}` : '',
          })
        }
      })
      .catch(() => setError('No se pudieron cargar tus direcciones'))
      .finally(() => setCargando(false))
  }, [idUsuario])

  async function guardar(e) {
    e.preventDefault()
    setError(null)
    try {
      const nueva = await crearUbicacion(idUsuario, {
        region: form.region,
        comuna: form.comuna,
        direccion: form.direccion.trim(),
        costoEnvio: calcularCostoEnvio(form.region),
      })
      setDirecciones((actual) => [...actual, nueva])
      onSeleccionar(nueva)
      setMostrarForm(false)
      setForm({ region: '', comuna: '', direccion: '' })
    } catch (err) {
      setError(err.message)
    }
  }

  async function eliminar(ubicacion) {
    setError(null)
    try {
      await eliminarUbicacion(ubicacion.idUbicacion, idUsuario)
      const restantes = direcciones.filter((d) => d.idUbicacion !== ubicacion.idUbicacion)
      setDirecciones(restantes)
      if (seleccionada?.idUbicacion === ubicacion.idUbicacion) {
        onSeleccionar(restantes[0] || null)
      }
    } catch (err) {
      setError(err.message)
    }
  }

  if (cargando) return <p className="text-muted small">Cargando direcciones...</p>

  return (
    <div className="mb-4">
      <label className="form-label text-muted small mb-2">Dirección de despacho</label>

      {direcciones.map((d) => (
        <div className="form-check d-flex align-items-start gap-2 mb-2" key={d.idUbicacion}>
          <input
            className="form-check-input mt-1"
            type="radio"
            name="direccion-envio"
            id={`dir-${d.idUbicacion}`}
            checked={seleccionada?.idUbicacion === d.idUbicacion}
            onChange={() => onSeleccionar(d)}
          />
          <label className="form-check-label small flex-grow-1" htmlFor={`dir-${d.idUbicacion}`}>
            {d.direccion}, {d.comuna} ({d.region})
            <span className="d-block text-muted">
              Envío: {d.costoEnvio > 0 ? formatoPrecio(d.costoEnvio) : 'Gratis'}
            </span>
          </label>
          <button
            type="button"
            className="btn btn-link text-danger p-0 small text-decoration-none"
            title="Eliminar dirección"
            onClick={() => eliminar(d)}
          >
            ✕
          </button>
        </div>
      ))}

      {mostrarForm ? (
        <form onSubmit={guardar} className="border rounded-3 p-2 mt-2">
          <select
            className="form-select form-select-sm mb-2"
            required
            value={form.region}
            onChange={(e) => setForm({ ...form, region: e.target.value, comuna: '' })}
          >
            <option value="">Selecciona una región</option>
            {Object.keys(UBICACIONES).map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <select
            className="form-select form-select-sm mb-2"
            required
            disabled={!form.region}
            value={form.comuna}
            onChange={(e) => setForm({ ...form, comuna: e.target.value })}
          >
            <option value="">{form.region ? 'Selecciona una comuna' : 'Primero selecciona una región'}</option>
            {comunasDeRegion(form.region).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="text"
            className="form-control form-control-sm mb-2"
            placeholder="Calle y número"
            required
            value={form.direccion}
            onChange={(e) => setForm({ ...form, direccion: e.target.value })}
          />
          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-sm btn-outline-success">Guardar dirección</button>
            {direcciones.length > 0 && (
              <button type="button" className="btn btn-sm btn-link text-muted" onClick={() => setMostrarForm(false)}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      ) : (
        <button type="button" className="btn btn-link btn-sm p-0 text-success" onClick={() => setMostrarForm(true)}>
          + Agregar dirección
        </button>
      )}

      {error && <small className="d-block text-danger mt-2">{error}</small>}
    </div>
  )
}
