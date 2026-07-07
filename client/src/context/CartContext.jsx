import { createContext, useContext, useMemo, useState } from 'react'
const CartContext = createContext(null)
const SLUG = 'hotel-samadhan'
const KEY = `qrmenu_cart_${SLUG}`
function initialCart() { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
export function CartProvider({ children }) {
  const [items, setItems] = useState(initialCart)
  const update = (next) => { setItems(next); localStorage.setItem(KEY, JSON.stringify(next)) }
  const addItem = (item, portion) => { const price = item.pricing?.[portion]?.price; if (!item.pricing?.[portion]?.available || !Number.isFinite(price)) return; const key = `${item.id}-${portion}`; const found = items.find(e => e.key === key); update(found ? items.map(e => e.key === key ? { ...e, quantity: e.quantity + 1 } : e) : [...items, { key, menuItemId: item.id, name: item.name, portion, unitPrice: price, quantity: 1 }]) }
  const decreaseItem = (item, portion) => { const id = item.id || item.menuItemId; const key = `${id}-${portion}`; update(items.flatMap(e => e.key !== key ? [e] : e.quantity > 1 ? [{ ...e, quantity: e.quantity - 1 }] : [])) }
  const removeItem = (key) => update(items.filter(e => e.key !== key))
  const clearCart = () => update([])
  const quantityFor = (id, portion) => items.find(e => e.key === `${id}-${portion}`)?.quantity || 0
  const itemCount = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items])
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.unitPrice * i.quantity, 0), [items])
  return <CartContext.Provider value={{ items, addItem, decreaseItem, removeItem, clearCart, quantityFor, itemCount, subtotal }}>{children}</CartContext.Provider>
}
export const useCart = () => useContext(CartContext)
