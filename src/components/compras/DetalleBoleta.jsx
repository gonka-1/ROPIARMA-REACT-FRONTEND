import { useEffect, useState } from 'react'
import { listarDetallesBoleta } from '../../services/compras'

function formatoPrecio(valor) {
  return '$' + Math.round(valor || 0).toLocaleString('es-CL')
}

// Muestra los productos comprados en una boleta (entidad DetalleBoleta)
export default function DetalleBoleta({ idBoleta }) {
  const [detalles, setDetalles] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!idBoleta) return
    let cancelado = false
    setCargando(true)
    setError(null)
    listarDetallesBoleta(idBoleta)
      .then((lista) => {
        if (!cancelado) setDetalles(lista)
      })
      .catch(() => {
        if (!cancelado) setError('No se pudo cargar el detalle de la compra')
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })
    return () => {
      cancelado = true
    }
  }, [idBoleta])

  if (cargando) return <p className="text-muted small mb-0">Cargando detalle...</p>
  if (error) return <p className="text-danger small mb-0">{error}</p>
  if (detalles.length === 0) return <p className="text-muted small mb-0">La boleta no tiene productos.</p>

  const total = detalles.reduce((acc, d) => acc + d.cantidad * d.precioUnitario, 0)
  const unidades = detalles.reduce((acc, d) => acc + d.cantidad, 0)

  return (
    <div className="table-responsive">
      <table className="table table-sm align-middle mb-0 bg-white">
        <thead>
          <tr className="small text-muted">
            <th>Producto</th>
            <th className="text-center">Cantidad</th>
            <th className="text-end">Precio unitario</th>
            <th className="text-end">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {detalles.map((d) => (
            <tr key={d.idDetalleBoleta}>
              <td>{d.producto?.nombre || 'Producto'}</td>
              <td className="text-center">
                {d.cantidad} {d.producto?.unidad || 'un.'}
              </td>
              <td className="text-end">{formatoPrecio(d.precioUnitario)}</td>
              <td className="text-end">{formatoPrecio(d.cantidad * d.precioUnitario)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="fw-bold">
            <td>Total</td>
            <td className="text-center">{unidades} unidades</td>
            <td></td>
            <td className="text-end">{formatoPrecio(total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
