import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard'
import { listarProductos } from '../services/productos'
import { listarCategorias } from '../services/categorias'
import { listarProductosPorCategoria } from '../services/productos'
import { obtenerSlug } from '../utils/categorias'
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

    listarCategorias()
      .then((cats) => {
        const cat = cats.find((c) => obtenerSlug(c.nombreCategoria) === categoria.toLowerCase())
        return cat ? listarProductosPorCategoria(cat.idCategoria) : []
  })
      .then(setProductos)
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

  if (productos.length === 0) {
    return (
      <div className="contenedor text-center my-5">
        <p>No hay productos disponibles en esta categoría.</p>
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
