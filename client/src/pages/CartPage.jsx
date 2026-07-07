import { useState } from 'react'
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { placeOrder } from '../services/api'
const SLUG = 'hotel-samadhan'
export default function CartPage() {
  const { items, addItem, decreaseItem, removeItem, subtotal, clearCart } = useCart()
  const [tableNumber, setTableNumber] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const submit = async (e) => {
    e.preventDefault(); setError('')
    if (!items.length) return setError('Your cart is empty.')
    const table = Number(tableNumber)
    if (!Number.isInteger(table) || table < 1 || table > 20) return setError('Enter a table number between 1 and 20.')
    setSubmitting(true)
    try {
      const key = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`
      const order = await placeOrder({ restaurantSlug: SLUG, tableNumber: table, customerName, idempotencyKey: key, items: items.map(({ menuItemId, portion, quantity }) => ({ menuItemId, portion, quantity })) })
      clearCart(); navigate(`/r/${SLUG}/order/${order.orderNumber}`, { state: { order } })
    } catch (err) { setError(err.message) } finally { setSubmitting(false) }
  }
  return <main className="checkout-page"><header className="checkout-head"><Link to={`/r/${SLUG}`} aria-label="Back to menu"><ArrowLeft /></Link><div><span>HOTEL SAMADHAN</span><h1>Your Cart</h1></div></header>
    {!items.length ? <section className="cart-empty"><ShoppingBag size={42}/><h2>Your cart is empty</h2><p>Add a dish from the menu to start your order.</p><Link to={`/r/${SLUG}`}>EXPLORE MENU</Link></section> : <div className="checkout-layout"><section className="order-list"><p className="checkout-eyebrow">ORDER SUMMARY</p>{items.map(item => <article className="cart-row" key={item.key}><div className="cart-row-main"><div><h3>{item.name}</h3><p>{item.portion} portion · ₹{item.unitPrice} each</p></div><button className="remove" onClick={() => removeItem(item.key)} aria-label={`Remove ${item.name}`}><Trash2 size={17}/></button></div><div className="cart-row-foot"><div className="cart-stepper"><button onClick={() => decreaseItem({ menuItemId: item.menuItemId }, item.portion)}><Minus size={16}/></button><b>{item.quantity}</b><button onClick={() => addItem({ id: item.menuItemId, name: item.name, pricing: { [item.portion]: { available: true, price: item.unitPrice } } }, item.portion)}><Plus size={16}/></button></div><strong>₹{item.unitPrice * item.quantity}</strong></div></article>)}<div className="total-row"><span>Subtotal</span><strong>₹{subtotal}</strong></div><small className="price-note">Final item prices are verified by the restaurant server when you place the order.</small></section>
      <form className="checkout-form" onSubmit={submit}><p className="checkout-eyebrow">TABLE DETAILS</p><label>Table number *<input inputMode="numeric" min="1" max="20" value={tableNumber} onChange={e => setTableNumber(e.target.value)} placeholder="e.g. 4" required /></label><label>Your name <span>(optional)</span><input maxLength="80" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Name for the order" /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="place-order" disabled={submitting}>{submitting ? 'PLACING ORDER…' : `PLACE ORDER · ₹${subtotal}`}</button><p className="submit-note">Your order is sent to the restaurant. Payment is handled separately.</p></form></div>}
  </main>
}
