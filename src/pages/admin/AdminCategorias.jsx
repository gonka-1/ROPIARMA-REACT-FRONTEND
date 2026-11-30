import { useEffect } from 'react'
import CrudPanel from '../../components/admin/CrudPanel'

const CAMPOS = [
  { name: 'nombreCategoria', label: 'Nombre', type: 'text', placeholder: 'Ej. Frutas Frescas', required: true },
]

const COLUMNAS = [
  { key: 'idCategoria', label: 'ID' },
  { key: 'nombreCategoria', label: 'Categoría', render: (c) => <strong>{c.nombreCategoria}</strong> },
]

export default function AdminCategorias() {
  useEffect(() => {
    document.title = 'Panel de Administración - Huerto Hogar'
  }, [])

  return (
    <>
      <div className="mb-4">
        <h3 className="admin-title mb-1">Gestión de Categorías</h3>
        <p className="text-muted small mb-0">Administra las categorías del catálogo.</p>
      </div>

      <CrudPanel
        endpoint="/api/v1/categorias"
        idField="idCategoria"
        fields={CAMPOS}
        columns={COLUMNAS}
        tituloAgregar="Agregar Categoría"
        tituloEditar="Editar Categoría"
        botonAgregar="Guardar Categoría"
        botonEditar="Actualizar Categoría"
        confirmarEliminar="¿Estás seguro de eliminar esta categoría?"
        buildRecord={(v) => ({ nombreCategoria: v.nombreCategoria.trim() })}
      />
    </>
  )
}