import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useSessionOpcional } from '../context/SessionContext'
import DireccionEnvio from '../components/checkout/DireccionEnvio'
import '../styles/style-carrito.css'
import App_alert from '../components/alerts/alert'

function formatoPrecio(valor) {
  return '$' + (valor || 0).toLocaleString('es-CL')
}

export default function Carrito() {
  const {
    items, changeQty, removeItem, clear, comprar, enLinea, idUsuario,
    applyCoupon, couponMessage, subtotal, discountAmount, total,
  } = useCart()
  const user = useSessionOpcional()?.user || null
  const [direccion, setDireccion] = useState(null)
  const [metodoPago, setMetodoPago] = useState('DEBITO')
  const [procesando, setProcesando] = useState(false)
  const [compraExitosa, setCompraExitosa] = useState(null)
  const [cupon, setCupon] = useState('')
  const navigate = useNavigate()
  const [mostrarAlert, setMostrarAlert] = useState(false)
  const [msgAlert, setMsgAlert] = useState('')
  const [variantAlert, setVariantAlert] = useState('success')

  function mostrarMensaje(mensaje, variant = 'success') {
    setMsgAlert(mensaje)
    setVariantAlert(variant)
    setMostrarAlert(true)
  }

  useEffect(() => {
    document.title = 'Carrito - Huerto Hogar'
  }, [])

  const costoEnvio = direccion?.costoEnvio || 0
  const totalConEnvio = total + costoEnvio

  async function handleComprar() {
    if (items.length === 0) {
      mostrarMensaje('Tu carrito está vacío. Agrega productos antes de continuar.', 'danger')
      return
    }
    if (!user) {
      mostrarMensaje('Debes iniciar sesión para finalizar tu compra.', 'warning')
      setTimeout(() => navigate('/login'), 1500)
      return
    }
    if (!enLinea) {
      mostrarMensaje('No se pudo conectar tu carrito con el servidor. Intenta más tarde.', 'danger')
      return
    }
    if (!direccion) {
      mostrarMensaje('Selecciona o agrega una dirección de despacho.', 'danger')
      return
    }
    setProcesando(true)
    try {
      const { boleta, envio } = await comprar(metodoPago)
      setCompraExitosa({ boleta, envio, direccion })
      setCupon('')
      mostrarMensaje('¡Muchas gracias por tu compra en Huerto Hogar!', 'success')
    } catch (err) {
      mostrarMensaje(err.message || 'No se pudo completar la compra', 'danger')
    } finally {
      setProcesando(false)
    }
  }

  async function handleVaciar() {
    if (items.length === 0) return
    try {
      await clear()
      setCupon('')
      mostrarMensaje('Carrito vaciado', 'warning')
    } catch (err) {
      mostrarMensaje(err.message, 'danger')
    }
  }

  async function handleEliminar(indice, nombre) {
    try {
      await removeItem(indice)
      mostrarMensaje(`${nombre} eliminado del carrito`, 'warning')
    } catch (err) {
      mostrarMensaje(err.message, 'danger')
    }
  }

  async function handleCantidad(indice, cambio) {
    try {
      await changeQty(indice, cambio)
    } catch (err) {
      mostrarMensaje(err.message || 'No hay stock suficiente', 'danger')
    }
  }

  if (compraExitosa) {
    const { boleta, envio, direccion: dir } = compraExitosa
    return (
      <div className="container my-5">
        <App_alert
          mostrarAlert={mostrarAlert}
          cerrarAlert={() => setMostrarAlert(false)}
          variant={variantAlert}
          msgAlert={msgAlert}
        />
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center mx-auto" style={{ maxWidth: '560px', backgroundColor: '#FFF3E0' }}>
          <h3 className="fw-bold mb-3" style={{ color: '#2E8B57' }}>¡Compra realizada!</h3>
          <p className="mb-1">Boleta N° <strong>{boleta.idBoleta}</strong> por <strong>{formatoPrecio(boleta.total)}</strong></p>
          <p className="text-muted small mb-3">Despacho a: {dir.direccion}, {dir.comuna}</p>
          <p className="mb-1">Tu código de seguimiento es:</p>
          <p className="fs-3 fw-bold" style={{ color: '#2E8B57' }}>{envio.codigoSeguimiento}</p>
          <div className="d-flex gap-2 justify-content-center mt-3">
            <Link to={`/seguimiento?codigo=${envio.codigoSeguimiento}`} className="btn btn-success" style={{ backgroundColor: '#2E8B57', borderColor: '#2E8B57' }}>
              Ver seguimiento
            </Link>
            <Link to="/categorias" className="btn btn-outline-success">Seguir comprando</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container my-5">
      <App_alert
        mostrarAlert={mostrarAlert}
        cerrarAlert={() => setMostrarAlert(false)}
        variant={variantAlert}
        msgAlert={msgAlert}
      />

      <div className="row g-4 align-items-start">
        {/* Columna Izquierda: Productos alineados de arriba hacia abajo */}
        <div className="col-lg-8">
          {items.length === 0 ? (
            <div className="card border-0 shadow-sm p-5 text-center text-muted rounded-4">
              <h5>Tu carrito está vacío</h5>
              <p className="mb-0">Agrega productos desde la tienda para verlos aquí.</p>
            </div>
          ) : (
            <div 
              className="card border-0 shadow-sm rounded-4 p-4 d-flex flex-column justify-content-start gap-3"
              style={{ minHeight: 'auto', backgroundColor: '#FFF3E0' }}
            >
              {/* Encabezado */}
              <h5 className="fw-bold mb-2 text-dark border-bottom pb-2">
                Productos en el Carrito
              </h5>

              {/* Lista compacta de ítems */}
              <div className="d-flex flex-column gap-3">
                {items.map((item, indice) => (
                  <div
                    className="card border-0 shadow-sm p-3 rounded-3 bg-white"
                    key={item.id}
                    style={{ height: 'auto' }}
                  >
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                      
                      {/* Información del Producto */}
                      <div style={{ minWidth: '160px' }}>
                        <h6 className="fw-bold mb-1 text-dark">{item.nombre}</h6>
                        <span className="text-muted small">
                          {formatoPrecio(item.precio)} / {item.unidad}
                        </span>
                      </div>

                      {/* Controles de Cantidad */}
                      <div className="d-flex align-items-center border rounded-3 px-2 py-1 bg-light">
                        <button
                          className="btn btn-sm border-0 px-2 fw-bold text-dark"
                          onClick={() => handleCantidad(indice, -1)}
                        >
                          -
                        </button>
                        <span className="px-3 fw-bold small">
                          {item.cantidad} {item.unidad}
                        </span>
                        <button
                          className="btn btn-sm border-0 px-2 fw-bold text-dark"
                          onClick={() => handleCantidad(indice, 1)}
                        >
                          +
                        </button>
                      </div>

                      {/* Subtotal por ítem y Botón Eliminar */}
                      <div className="d-flex align-items-center gap-3">
                        <span className="fw-bold fs-5 text-dark">
                          {formatoPrecio(item.precio * item.cantidad)}
                        </span>
                        <button
                          className="btn btn-link text-danger p-0 border-0 fs-5 text-decoration-none"
                          onClick={() => handleEliminar(indice, item.nombre)}
                          title="Eliminar producto"
                        >
                          ✕
                        </button>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Columna Derecha: Resumen de Compra */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm p-4 rounded-4 bg-white" style={{ height: 'auto' }}>
            <h5 className="fw-bold mb-4 text-dark border-bottom pb-2">Resumen de compra</h5>
            
            <div className="d-flex justify-content-between align-items-center mb-2 text-muted">
              <span>Productos</span>
              <span className="fw-semibold text-dark">{formatoPrecio(subtotal)}</span>
            </div>

            {discountAmount > 0 && (
              <div className="d-flex justify-content-between align-items-center mb-2 text-success">
                <span>Descuento</span>
                <span className="fw-semibold">-{formatoPrecio(discountAmount)}</span>
              </div>
            )}

            <div className="d-flex justify-content-between align-items-center mb-3 text-muted">
              <span>Envío</span>
              {costoEnvio > 0 ? (
                <span className="fw-semibold text-dark">{formatoPrecio(costoEnvio)}</span>
              ) : (
                <span className="text-success fw-semibold">Gratis</span>
              )}
            </div>

            <hr className="my-3" />

            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="fw-bold fs-5 text-dark">Total</span>
              <span className="fw-bold fs-3 text-success">{formatoPrecio(totalConEnvio)}</span>
            </div>

            {/* Cupón */}
            <div className="mb-4">
              <label className="form-label text-muted small mb-2">
                Ingrese el cupón de descuento
              </label>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ej: DESCUENTO10"
                  value={cupon}
                  onChange={(e) => setCupon(e.target.value)}
                />
                <button
                  className="btn btn-outline-success text-uppercase fw-semibold"
                  type="button"
                  onClick={() => applyCoupon(cupon)}
                >
                  Aplicar
                </button>
              </div>
              {couponMessage && (
                <small
                  className={`d-block mt-2 small ${
                    couponMessage.tipo === 'exito' ? 'text-success' : 'text-danger'
                  }`}
                >
                  {couponMessage.texto}
                </small>
              )}
            </div>

            {/* Despacho y pago (solo con sesión iniciada) */}
            {user && enLinea && items.length > 0 && (
              <>
                <DireccionEnvio
                  idUsuario={idUsuario}
                  user={user}
                  seleccionada={direccion}
                  onSeleccionar={setDireccion}
                />
                <div className="mb-4">
                  <label className="form-label text-muted small mb-2">Método de pago</label>
                  <select className="form-select" value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
                    <option value="DEBITO">Débito</option>
                    <option value="CREDITO">Crédito</option>
                    <option value="TRANSFERENCIA">Transferencia</option>
                  </select>
                </div>
              </>
            )}
            {!user && items.length > 0 && (
              <p className="small text-muted mb-3">
                <Link to="/login">Inicia sesión</Link> para elegir tu dirección y finalizar la compra.
              </p>
            )}

            {/* Acciones */}
            <button
              className="btn btn-success w-100 py-3 fw-bold rounded-3 mb-2"
              onClick={handleComprar}
              disabled={procesando}
              style={{ backgroundColor: '#2E8B57', borderColor: '#2E8B57' }}
            >
              {procesando ? 'Procesando...' : 'Continuar compra'}
            </button>
            <button
              className="btn btn-link text-danger w-100 text-decoration-none btn-sm"
              onClick={handleVaciar}
            >
              Vaciar carrito
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}