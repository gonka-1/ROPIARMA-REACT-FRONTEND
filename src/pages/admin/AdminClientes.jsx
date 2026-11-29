import { useEffect } from 'react'
import CrudPanel from '../../components/admin/CrudPanel'

const CAMPOS = [
  { name: 'nombre', label: 'Nombre', type: 'text', placeholder: 'Ej: María', colClass: 'col-6 mb-3', required: true },
  { name: 'apellido', label: 'Apellido', type: 'text', placeholder: 'Ej: González', colClass: 'col-6 mb-3', required: true },
  { name: 'rut', label: 'RUT', type: 'text', placeholder: '12.345.678-9', required: true },
  { name: 'email', label: 'Correo Electrónico', type: 'email', placeholder: 'maria@ejemplo.com', required: true },
  { name: 'telefono', label: 'Teléfono', type: 'tel', placeholder: '+56 9 1234 5678' },
  {
    name: 'region', label: 'Región', type: 'select', required: true,
    options: ['Región Metropolitana', 'Valparaíso', 'Bío Bío', 'Coquimbo', { value: 'Otra', label: 'Otra Región' }],
  },
]

const COLUMNAS = [
  { key: 'nombre', label: 'Nombre Completo', render: (c) => <strong>{c.nombre} {c.apellido}</strong> },
  { key: 'email', label: 'Correo' },
  { key: 'telefono', label: 'Teléfono', render: (c) => c.telefono || 'Sin registro' },
  { key: 'region', label: 'Región', render: (c) => c.region || 'Sin registro' },
  { key: 'rut', label: 'RUT', render: (c) => <span className="fw-bold">{c.rut || 'Sin registro'}</span> },
]

export default function AdminClientes() {
  useEffect(() => {
    document.title = 'Panel de Administración - Huerto Hogar'
  }, [])

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="admin-title mb-1">Gestión de Clientes</h3>
          <p className="text-muted small mb-0">Administra la información de tus clientes.</p>
        </div>
      </div>

      <CrudPanel
        endpoint="/api/usuarios/clientes"
        baseEndpoint="/api/usuarios"
        idField="idUsuario"
        fields={CAMPOS}
        columns={COLUMNAS}
        tituloAgregar="Registrar Cliente"
        tituloEditar="Editar Cliente"
        botonAgregar="Guardar Cliente"
        botonEditar="Actualizar Cliente"
        confirmarEliminar="¿Estás seguro de eliminar este cliente?"
        buildRecord={(valores) => ({
          nombre: valores.nombre.trim(),
          apellido: valores.apellido.trim(),
          email: valores.email.trim(),
          telefono: valores.telefono.trim(),
          region: valores.region,
          rut: valores.rut.trim()
        })}
      />
    </>
  )
}