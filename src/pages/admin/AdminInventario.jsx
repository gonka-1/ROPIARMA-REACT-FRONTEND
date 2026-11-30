import { useEffect, useState } from 'react'
import { get, put } from '../../services/api'

export default function AdminInventario() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [editando, setEditando] = useState(null)
  const [nuevoStock, setNuevoStock] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    document.title = 'Panel de Administración - Huerto Hogar'
    cargarProductos()
  }, [])

  async function cargarProductos() {
    try {
      setCargando(true)
      setError(null)
      const data = await get('/api/v1/productos')
      setProductos(data)
    } catch {
      setError('No se pudo cargar el inventario.')
    } finally {
      setCargando(false)
    }
  }

  function abrirEdicion(producto) {
    setEditando(producto)
    setNuevoStock(String(producto.stock))
  }

  async function guardarStock(e) {
    e.preventDefault()
    if (!editando) return

    try {
      setGuardando(true)
      const payload = {
        ...editando,
        stock: parseInt(nuevoStock, 10),
        categoria: { idCategoria: editando.categoria.idCategoria },
      }
      const actualizado = await put(`/api/v1/productos/${editando.idProducto}`, payload)
      setProductos((prev) =>
        prev.map((p) => (p.idProducto === actualizado.idProducto ? actualizado : p))
      )
      setEditando(null)
    } catch {
      alert('Error al actualizar el stock.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="admin-title mb-1">Gestión de Inventario</h3>
          <p className="text-muted small mb-0">
            Actualiza el stock disponible de los productos del catálogo.
          </p>
        </div>
      </div>

      {/* Formulario rápido que aparece solo al presionar Editar */}
      {editando && (
        <div className="card shadow-sm mb-4 border-0">
          <div className="card-body">
            <h5 className="card-title mb-3">
              Actualizar Stock: <strong>{editando.nombre}</strong>
            </h5>
            <form onSubmit={guardarStock} className="row g-3 align-items-end">
              <div className="col-md-4">
                <label className="form-label">
                  Stock ({editando.unidad || 'u.'})
                </label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={nuevoStock}
                  onChange={(e) => setNuevoStock(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-8 d-flex gap-2">
                <button type="submit" className="btn btn-success" disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Guardar Stock'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEditando(null)}
                  disabled={guardando}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {cargando ? (
        <p className="text-muted">Cargando inventario...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.idProducto}>
                  <td><strong>{p.nombre}</strong></td>
                  <td>
                    <span className="badge badge-categoria">
                      {p.categoria?.nombreCategoria || 'Sin categoría'}
                    </span>
                  </td>
                  <td>${Number(p.precio).toLocaleString('es-CL')}</td>
                  <td>{p.stock} {p.unidad || 'u.'}</td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-warning"
                      onClick={() => abrirEdicion(p)}
                    >
                      Editar Stock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}