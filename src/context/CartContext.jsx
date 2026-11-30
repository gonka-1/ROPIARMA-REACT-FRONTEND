import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocalStorageState } from '../hooks/useLocalStorageState'
import { useSessionOpcional } from './SessionContext'
import { obtenerIdUsuario } from '../services/usuario'
import {
  obtenerCarritoActual,
  listarDetalles,
  agregarDetalle,
  actualizarDetalle,
  eliminarDetalle,
  vaciarCarrito,
} from '../services/carrito'
import { realizarCompra } from '../services/compras'

const CUPONES = {
  HUERTITO10: 0.1,
  FUJI123: 0.2,
}

const CartContext = createContext(null)

// convierte un DetalleCarrito del backend al formato que usan las páginas
function detalleAItem(d) {
  return {
    id: d.producto.idProducto,
    idDetalle: d.idDetalleCarrito,
    nombre: d.producto.nombre,
    precio: d.precioUnitario,
    cantidad: d.cantidad,
    unidad: d.producto.unidad || 'un.',
    stock: d.producto.stock,
  }
}

// Sin sesión el carrito vive en localStorage (como antes).
// Con sesión iniciada se usa el carrito del backend (Carrito + DetalleCarrito)
// y lo que el usuario tenía en el carrito local se traspasa al iniciar sesión.
export function CartProvider({ children }) {
  const sesion = useSessionOpcional()
  const user = sesion?.user || null

  const [localItems, setLocalItems] = useLocalStorageState('carrito', [])
  const [serverItems, setServerItems] = useState([])
  const [idCarrito, setIdCarrito] = useState(null)
  const [idUsuario, setIdUsuario] = useState(null)
  const [discountRate, setDiscountRate] = useState(0)
  const [couponMessage, setCouponMessage] = useState(null)

  const localItemsRef = useRef(localItems)
  localItemsRef.current = localItems
  const syncRef = useRef({ email: null, promesa: null })

  const enLinea = !!user && idCarrito !== null
  const items = enLinea ? serverItems : localItems

  const recargarCarrito = useCallback(async (id = idCarrito) => {
    if (id === null) return
    const detalles = await listarDetalles(id)
    setServerItems(detalles.map(detalleAItem))
  }, [idCarrito])

  // al iniciar o cerrar sesión: busca el carrito del usuario en el backend
  useEffect(() => {
    let cancelado = false

    if (!user?.token) {
      syncRef.current = { email: null, promesa: null }
      setIdCarrito(null)
      setIdUsuario(null)
      setServerItems([])
      return
    }

    // la promesa se guarda en un ref para no traspasar dos veces el carrito local (StrictMode)
    if (syncRef.current.email !== user.email) {
      syncRef.current = {
        email: user.email,
        promesa: (async () => {
          const idU = await obtenerIdUsuario(user)
          if (!idU) return null
          const carrito = await obtenerCarritoActual(idU)
          // traspasa al backend lo que había en el carrito sin sesión
          for (const item of localItemsRef.current) {
            if (typeof item.id === 'number') {
              try {
                await agregarDetalle(carrito.idCarrito, item.id, item.cantidad)
              } catch {
                // sin stock o producto inexistente: se omite
              }
            }
          }
          setLocalItems([])
          return { idU, idC: carrito.idCarrito }
        })(),
      }
    }

    syncRef.current.promesa
      .then(async (resultado) => {
        if (cancelado || !resultado) return
        setIdUsuario(resultado.idU)
        setIdCarrito(resultado.idC)
        const detalles = await listarDetalles(resultado.idC)
        if (!cancelado) setServerItems(detalles.map(detalleAItem))
      })
      .catch(() => {
        // si falla el backend se sigue usando el carrito local
      })

    return () => {
      cancelado = true
    }
  }, [user?.token, user?.email])

  async function addToCart(producto, cantidad) {
    const idProducto = producto.idProducto ?? producto.id
    if (enLinea) {
      await agregarDetalle(idCarrito, idProducto, cantidad)
      await recargarCarrito()
      return
    }
    setLocalItems((lista) => {
      const indiceExistente = lista.findIndex((item) => item.id === idProducto)
      if (indiceExistente !== -1) {
        const copia = [...lista]
        copia[indiceExistente] = {
          ...copia[indiceExistente],
          cantidad: copia[indiceExistente].cantidad + cantidad,
        }
        return copia
      }
      return [
        ...lista,
        {
          id: idProducto,
          nombre: producto.nombre,
          precio: producto.precio,
          cantidad,
          unidad: producto.unidad,
          stock: producto.stock,
        },
      ]
    })
  }

  async function changeQty(indice, cambio) {
    if (enLinea) {
      const item = serverItems[indice]
      if (!item) return
      const nueva = item.cantidad + cambio
      try {
        if (nueva <= 0) {
          await eliminarDetalle(item.idDetalle)
        } else {
          await actualizarDetalle(item.idDetalle, nueva)
        }
      } finally {
        await recargarCarrito()
      }
      return
    }
    setLocalItems((lista) => {
      const copia = [...lista]
      copia[indice] = { ...copia[indice], cantidad: copia[indice].cantidad + cambio }
      if (copia[indice].cantidad <= 0) {
        copia.splice(indice, 1)
      }
      return copia
    })
  }

  async function removeItem(indice) {
    if (enLinea) {
      const item = serverItems[indice]
      if (!item) return
      await eliminarDetalle(item.idDetalle)
      await recargarCarrito()
      return
    }
    setLocalItems((lista) => lista.filter((_, i) => i !== indice))
  }

  async function clear() {
    setDiscountRate(0)
    setCouponMessage(null)
    if (enLinea) {
      await vaciarCarrito(idCarrito)
      setServerItems([])
      return
    }
    setLocalItems([])
  }

  // genera boleta, pago y envío. El backend vacía el carrito al crear la boleta.
  async function comprar(metodoPago) {
    if (!enLinea) throw new Error('Debes iniciar sesión para comprar')
    const resultado = await realizarCompra(idCarrito, metodoPago)
    setDiscountRate(0)
    setCouponMessage(null)
    await recargarCarrito()
    return resultado
  }

  function applyCoupon(codigoIngresado) {
    const codigo = codigoIngresado.trim().toUpperCase()
    if (CUPONES[codigo]) {
      setDiscountRate(CUPONES[codigo])
      setCouponMessage({ tipo: 'exito', texto: `Cupón del ${CUPONES[codigo] * 100}% aplicado!!` })
    } else {
      setDiscountRate(0)
      setCouponMessage({ tipo: 'error', texto: 'Cupón no valido' })
    }
  }

  function cantidadEnCarrito(productoId) {
    const item = items.find((i) => i.id === productoId)
    return item ? item.cantidad : 0
  }

  const subtotal = useMemo(() => items.reduce((acc, item) => acc + item.precio * item.cantidad, 0), [items])
  const discountAmount = useMemo(() => Math.round(subtotal * discountRate), [subtotal, discountRate])
  const total = subtotal - discountAmount
  const count = useMemo(() => items.reduce((acc, item) => acc + (item.cantidad || 1), 0), [items])

  const value = {
    items,
    addToCart,
    changeQty,
    removeItem,
    clear,
    comprar,
    recargarCarrito,
    enLinea,
    idUsuario,
    applyCoupon,
    couponMessage,
    discountRate,
    subtotal,
    discountAmount,
    total,
    count,
    cantidadEnCarrito,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>')
  return ctx
}
