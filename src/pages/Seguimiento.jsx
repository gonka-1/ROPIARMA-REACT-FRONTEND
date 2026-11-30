import { Fragment, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSessionOpcional } from '../context/SessionContext'
import { buscarEnvioPorCodigo, listarBoletasUsuario, listarEnviosBoleta, listarDetallesBoleta } from '../services/compras'
import { obtenerIdUsuario } from '../services/usuario'
import DetalleBoleta from '../components/compras/DetalleBoleta'

import '../styles/style-seguimiento.css'

// estado del envío en el backend -> texto y avance de la barra
const ESTADOS_ENVIO = {
  PREPARANDO: { texto: 'Preparando', progreso: '40%' },
  ENVIADO: { texto: 'En Camino', progreso: '75%' },
  ENTREGADO: { texto: 'Entregado', progreso: '100%' },
}

function formatoFecha(fecha) {
  if (!fecha) return ''
  const [a, m, d] = String(fecha).split('-')
  return d && m && a ? `${d}/${m}/${a}` : fecha
}

function formatoPrecio(valor) {
  return '$' + (valor || 0).toLocaleString('es-CL')
}

function armarResultado(envio) {
  const estado = ESTADOS_ENVIO[envio.estadoEnvio] || { texto: envio.estadoEnvio, progreso: '15%' }
  const u = envio.boleta?.usuario || {}
  const direccion = [
    u.calle ? `${u.calle}${u.numeracion ? ' ' + u.numeracion : ''}` : null,
    u.comuna,
    u.ciudad,
  ].filter(Boolean).join(', ')
  return {
    id: envio.codigoSeguimiento,
    cliente: [u.nombre, u.apellido].filter(Boolean).join(' ') || 'Cliente',
    direccion: direccion || 'Sin dirección registrada',
    estado: estado.texto,
    progreso: estado.progreso,
    fecha: formatoFecha(envio.fechaActualizacion),
    idBoleta: envio.boleta?.idBoleta,
    total: envio.boleta?.total,
  }
}

export default function Seguimiento() {
  const user = useSessionOpcional()?.user || null
  const [searchParams] = useSearchParams()
  const [codigo, setCodigo] = useState(searchParams.get('codigo') || '')
  const [resultado, setResultado] = useState(null)
  const [error, setError] = useState(null)
  const [buscando, setBuscando] = useState(false)
  const [misPedidos, setMisPedidos] = useState([])
  const [abierta, setAbierta] = useState(null)
  const [detalles, setDetalles] = useState({})
  

  useEffect(() => {
    document.title = 'Huerto Hogar'
  }, [])

  // si viene ?codigo= en la URL (desde el carrito) busca al tiro
  useEffect(() => {
    const desdeUrl = searchParams.get('codigo')
    if (desdeUrl && user) buscar(desdeUrl)
  }, [user?.token])

  // lista las compras del usuario con su código de seguimiento
  useEffect(() => {
    if (!user?.token) {
      setMisPedidos([])
      return
    }
    let cancelado = false
    ;(async () => {
      const idUsuario = await obtenerIdUsuario(user)
      if (!idUsuario) return
      const boletas = await listarBoletasUsuario(idUsuario)
      const conEnvio = await Promise.all(
        boletas.map(async (b) => {
          const envios = await listarEnviosBoleta(b.idBoleta).catch(() => [])
          return { ...b, envio: envios[0] || null }
        })
      )
      if (!cancelado) setMisPedidos(conEnvio.sort((a, b) => b.idBoleta - a.idBoleta))
    })().catch(() => {})
    return () => {
      cancelado = true
    }
  }, [user?.token])

  async function buscar(valor) {
    const codigoNormalizado = valor.trim().toUpperCase()
    setCodigo(codigoNormalizado)
    setBuscando(true)
    setError(null)
    try {
      const envio = await buscarEnvioPorCodigo(codigoNormalizado)
      setResultado(armarResultado(envio))
    } catch (err) {
      setResultado(null)
      setError(
        err.status === 401
          ? 'Debes iniciar sesión para consultar el seguimiento.'
          : 'No encontramos ningún pedido con ese código. Revisa que esté bien escrito (ej: ROP-1A2B3C4D).'
      )
    } finally {
      setBuscando(false)
    }
  }

  async function verDetalle(idBoleta) {
    if (abierta === idBoleta) {
      setAbierta(null)
      return
    }
    setAbierta(idBoleta)
    if (!detalles[idBoleta]) {
      try {
        const lista = await listarDetallesBoleta(idBoleta)
        setDetalles((d) => ({ ...d, [idBoleta]: lista }))
      } catch {
        setDetalles((d) => ({ ...d, [idBoleta]: [] }))
      }
    }
}

  function buscarPedido(e) {
    e.preventDefault()
    buscar(codigo)
  }

  return (
    <div className="container my-5 contenedor-principal-seguimiento">
      <div className="text-center mb-5">
        <h2 className="fw-bold display-6 titulo-seguimiento">Seguimiento de Pedido</h2>
        <p className="text-muted">Consulta el estado de tu compra en tiempo real ingresando tu código de pedido</p>
      </div>

      {/* Buscador */}
      <div className="card border-0 shadow-sm p-4 mb-4 rounded-4 tarjeta-buscador">
        <form onSubmit={buscarPedido}>
          <label className="form-label fw-bold text-dark mb-2">Código de Seguimiento:</label>
          <div className="d-flex gap-0" style={{ height: '48px' }}>
            <input
              type="text"
              className="form-control input-seguimiento"
              placeholder="Ej: ROP-1A2B3C4D"
              required
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
            />
            <button
              className="btn fw-bold px-4 btn-seguimiento d-flex align-items-center justify-content-center"
              type="submit"
              disabled={buscando}
              style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0, whiteSpace: 'nowrap' }}
            >
              {buscando ? 'Buscando...' : 'Buscar'}
            </button>
          </div>
          <small className="text-muted mt-2 d-block">
            {user
              ? 'El código aparece al finalizar tu compra y en "Mis pedidos" más abajo.'
              : <><Link to="/login">Inicia sesión</Link> para consultar tus pedidos.</>}
          </small>
        </form>
      </div>

      {/* Resultado */}
      {resultado && (
        <div className="card border-0 shadow-sm p-4 rounded-4" style={{ backgroundColor: '#FFF3E0' }}>
          <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-4">
            <div>
              <h4 className="fw-bold mb-1 id-pedido" style={{ color: '#2E8B57' }}>
                Pedido: <span>{resultado.id}</span>
              </h4>
              <small className="text-muted">
                Boleta N° {resultado.idBoleta} · Actualizado el {resultado.fecha}
              </small>
            </div>

            <span
              className="badge rounded-pill fs-6 px-3 py-2 text-white"
              style={{ backgroundColor: '#2E8B57', whiteSpace: 'nowrap' }}
            >
              {resultado.estado}
            </span>
          </div>

          <div className="row g-3 mb-4 text-dark">
            <div className="col-sm-6">
              <p className="mb-1 text-muted small">Cliente:</p>
              <strong className="d-block">{resultado.cliente}</strong>
            </div>
            <div className="col-sm-6">
              <p className="mb-1 text-muted small">Dirección de entrega:</p>
              <strong className="d-block">{resultado.direccion}</strong>
            </div>
          </div>

          <h6 className="fw-bold mb-3 subtitulo-seguimiento" style={{ color: '#2E8B57' }}>Progreso de Envío</h6>

          <div
            className="w-100 mb-2 rounded-pill overflow-hidden"
            style={{ height: '14px', backgroundColor: '#E0E0E0' }}
          >
            <div
              className="h-100 rounded-pill"
              style={{
                width: resultado.progreso,
                backgroundColor: '#2E8B57',
                transition: 'width 0.4s ease',
              }}
            ></div>
          </div>

          <div className="row text-center small text-muted mt-2">
            <div className="col-3">Recibido</div>
            <div className="col-3">Preparando</div>
            <div className="col-3">En Camino</div>
            <div className="col-3">Entregado</div>
          </div>

          <h6 className="fw-bold mt-4 mb-3 subtitulo-seguimiento" style={{ color: '#2E8B57' }}>Productos del pedido</h6>
          <DetalleBoleta idBoleta={resultado.idBoleta} />
        </div>
      )}

      {error && (
        <div className="alert alert-danger border-0 shadow-sm rounded-3 mt-3 text-center" role="alert">
          {error}
        </div>
      )}

      {/* Mis pedidos */}
      {user && misPedidos.length > 0 && (
        <div className="card border-0 shadow-sm p-4 mt-4 rounded-4">
          <h5 className="fw-bold mb-3" style={{ color: '#2E8B57' }}>Mis pedidos</h5>
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Boleta</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Detalle</th>
                  <th>Seguimiento</th>
                  <th></th>
                </tr>
              </thead>
                <tbody>
                  {misPedidos.map((p) => (
                    <Fragment key={p.idBoleta}>
                      <tr>
                        <td>N° {p.idBoleta}</td>
                        <td>{formatoFecha(p.fecha)}</td>
                        <td>{formatoPrecio(p.total)}</td>
                        <td>{p.estado}</td>
                        <td>
                          {p.envio ? (
                            <button
                              type="button"
                              className="btn btn-link p-0 text-success"
                              onClick={() => buscar(p.envio.codigoSeguimiento)}
                            >
                              {p.envio.codigoSeguimiento}
                            </button>
                          ) : (
                            <span className="text-muted small">Sin envío</span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-link p-0 text-success"
                            onClick={() => verDetalle(p.idBoleta)}
                          >
                            {abierta === p.idBoleta ? 'Ocultar' : 'Ver detalle'}
                          </button>
                        </td>
                      </tr>
                      {abierta === p.idBoleta && (
                        <tr>
                          <td colSpan={6} className="bg-light">
                            {!detalles[p.idBoleta] ? (
                              'Cargando...'
                            ) : detalles[p.idBoleta].length === 0 ? (
                              'Sin detalle'
                            ) : (
                              <ul className="mb-0 small">
                                {detalles[p.idBoleta].map((d) => (
                                  <li key={d.idDetalleBoleta}>
                                    {d.cantidad} × {d.producto?.nombre} — {formatoPrecio(d.precioUnitario)} c/u
                                    ({formatoPrecio(d.cantidad * d.precioUnitario)})
                                  </li>
                                ))}
                              </ul>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
