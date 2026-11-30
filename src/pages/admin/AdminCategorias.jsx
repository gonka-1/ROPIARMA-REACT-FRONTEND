import { useEffect, useState } from 'react'
import { get, put } from '../../services/api'
import App_alert from '../../components/alerts/alert'

export default function AdminCategorias() {
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [editando, setEditando] = useState(null)
  const [nombreCategoria, setNombreCategoria] = useState('')
  const [guardando, setGuardando] = useState(false)

  const [mostrarAlert, setMostrarAlert] = useState(false)
  const [msgAlert, setMsgAlert] = useState('')
  const [variantAlert, setVariantAlert] = useState('success')

  useEffect(() => {
    document.title = 'Panel de Administración - Huerto Hogar'
    cargarCategorias()
  }, [])

  function mostrarMensaje(mensaje, variant = 'success') {
    setMsgAlert(mensaje)
    setVariantAlert(variant)
    setMostrarAlert(true)
  }

  async function cargarCategorias() {
    try {
      setCargando(true)
      const data = await get('/api/v1/categorias')
      setCategorias(data)
    } catch {
      mostrarMensaje('Error al cargar las categorías', 'danger')
    } finally {
      setCargando(false)
    }
  }

  function seleccionarParaEditar(cat) {
    setEditando(cat)
    setNombreCategoria(cat.nombreCategoria)
  }

  function cancelarEdicion() {
    setEditando(null)
    setNombreCategoria('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!editando || !nombreCategoria.trim()) return

    try {
      setGuardando(true)
      const actualizada = await put(`/api/v1/categorias/${editando.idCategoria}`, {
        nombreCategoria: nombreCategoria.trim(),
      })
      setCategorias((prev) =>
        prev.map((c) => (c.idCategoria === actualizada.idCategoria ? actualizada : c))
      )
      mostrarMensaje('Categoría actualizada correctamente')
      cancelarEdicion()
    } catch {
      mostrarMensaje('Error al actualizar la categoría', 'danger')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <div className="mb-4">
        <h3 className="admin-title mb-1">Gestión de Categorías</h3>
        <p className="text-muted small mb-0">
          Edita el nombre de las categorías existentes del catálogo.
        </p>
      </div>

      <App_alert
        mostrarAlert={mostrarAlert}
        cerrarAlert={() => setMostrarAlert(false)}
        variant={variantAlert}
        msgAlert={msgAlert}
      />

      <div className="row g-4 align-items-start">
        {/* Columna Izquierda: Formulario solo de edición */}
        <div className="col-lg-4">
          <div className="card admin-card border-0 shadow-sm" style={{ backgroundColor: '#FEF4E7' }}>
            <div className="card-header bg-transparent border-0 pt-3 pb-0 text-center">
              <h6 className="card-title-custom fw-bold fs-5">Editar Categoría</h6>
            </div>
            <div className="card-body">
              {!editando ? (
                <p className="text-muted small text-center my-3">
                  Selecciona <strong>Editar</strong> en una categoría de la tabla para modificar su nombre.
                </p>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">
                      Nombre (ID #{editando.idCategoria})
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej. Frutas Frescas"
                      value={nombreCategoria}
                      onChange={(e) => setNombreCategoria(e.target.value)}
                      required
                    />
                  </div>
                  <div className="d-grid gap-2 pt-2">
                    <button
                      type="submit"
                      className="btn btn-warning w-100 py-2 fw-semibold"
                      disabled={guardando}
                    >
                      {guardando ? 'Actualizando...' : 'Actualizar Categoría'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-light btn-sm text-muted"
                      onClick={cancelarEdicion}
                      disabled={guardando}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Columna Derecha: Tabla */}
        <div className="col-lg-8">
          <div className="card admin-card border-0 shadow-sm p-3" style={{ backgroundColor: '#FEF4E7' }}>
            <div className="card-body p-0">
              <div className="table-responsive bg-white rounded-3 shadow-sm w-100">
                <table className="table table-hover align-middle mb-0 w-100">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Categoría</th>
                      <th className="text-end pe-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cargando ? (
                      <tr>
                        <td colSpan={3} className="text-center text-muted py-4">
                          Cargando categorías...
                        </td>
                      </tr>
                    ) : categorias.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center text-muted py-4">
                          No hay categorías registradas.
                        </td>
                      </tr>
                    ) : (
                      categorias.map((c) => (
                        <tr key={c.idCategoria}>
                          <td>{c.idCategoria}</td>
                          <td>
                            <strong>{c.nombreCategoria}</strong>
                          </td>
                          <td className="text-end pe-3">
                            <button
                              type="button"
                              className="btn btn-outline-warning btn-sm"
                              onClick={() => seleccionarParaEditar(c)}
                            >
                              Editar
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}