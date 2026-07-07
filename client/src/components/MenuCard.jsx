import { Leaf, Minus, Plus, Utensils } from 'lucide-react'
import { useCart } from '../context/CartContext'

function PortionControl({ item, portion, label }) {
  const { addItem, decreaseItem, quantityFor } = useCart()
  const option = item.pricing?.[portion]
  if (!option?.available || !Number.isFinite(option.price)) return null
  const quantity = quantityFor(item.id, portion)
  return (
    <div className="portion-control">
      <div><span className="portion-name">{label}</span><strong>₹{option.price}</strong></div>
      {quantity === 0 ? (
        <button className="add-button" onClick={() => addItem(item, portion)}>ADD <Plus size={16} /></button>
      ) : (
        <div className="stepper"><button aria-label={`Decrease ${item.name} ${label}`} onClick={() => decreaseItem(item, portion)}><Minus size={15} /></button><b>{quantity}</b><button aria-label={`Increase ${item.name} ${label}`} onClick={() => addItem(item, portion)}><Plus size={15} /></button></div>
      )}
    </div>
  )
}

export default function MenuCard({ item }) {
  return (
    <article className="menu-card">
      <div className="food-visual">{item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" /> : <><Utensils size={30} /><span>{item.category}</span></>}</div>
      <div className="card-content">
        <div className="veg-label"><Leaf size={13} /> VEG</div>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <div className="portion-grid"><PortionControl item={item} portion="half" label="Half" /><PortionControl item={item} portion="full" label="Full" /></div>
      </div>
    </article>
  )
}
