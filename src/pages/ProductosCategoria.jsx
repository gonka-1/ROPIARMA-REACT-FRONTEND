import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard'
import { listarProductos } from '../services/productos'
import '../styles/style-productos.css'

export default function ProductosCategoria() {
  const { categoria } = useParams()
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    document.title = 'Productos'
    setCargando(true)
    setError(null)

    listarProductos()
      .then((datos) => {
        const filtrados = datos.filter(
          (p) => p.categoria?.nombreCategoria?.toLowerCase() === decodeURIComponent(categoria).toLowerCase()
        )
        setProductos(filtrados)
      })
      .catch(() => {
        setError('No se pudieron cargar los productos. Intenta más tarde.')
      })
      .finally(() => {
        setCargando(false)
      })
  }, [categoria])

  if (cargando) {
    return (
      <div className="contenedor text-center my-5">
        <p>Cargando productos...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="contenedor my-5">
        <div className="alert alert-danger text-center" role="alert">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="contenedor">
      <div className="row row-cols-4 row-cols-md-5 justify-content-center g-3">
        {productos.map((producto) => (
          <ProductCard key={producto.idProducto} producto={producto} />
        ))}
      </div>
    </div>
  )
}
