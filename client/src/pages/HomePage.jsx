import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, MapPin, Search, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import MenuCard from '../components/MenuCard'
import MenuSkeleton from '../components/MenuSkeleton'
import { useCart } from '../context/CartContext'
import useRestaurantMenu from '../hooks/useRestaurantMenu'

const SLUG = 'hotel-samadhan'

export default function HomePage() {
  const navigate = useNavigate()
  const { restaurant, categories, loading, error } = useRestaurantMenu(SLUG)
  const { itemCount, subtotal } = useCart()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('All')
  const visible = useMemo(() => categories.map((category) => ({ ...category, items: category.items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()) || item.description.toLowerCase().includes(query.toLowerCase())) })).filter((category) => (active === 'All' || category.name === active) && category.items.length), [categories, query, active])

  if (loading) return <><div className="hero compact"><div className="eyebrow">HOTEL SAMADHAN</div><h1>Loading the menu…</h1></div><MenuSkeleton /></>
  if (error) return <main className="state-screen"><UtensilsCrossed size={40} /><h1>Menu unavailable</h1><p>{error}</p><button onClick={() => location.reload()}>Try again</button></main>

  return (
    <main className={itemCount ? 'page has-cart' : 'page'}>
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-top"><span className="monogram">HS</span><span className={restaurant?.isOpen ? 'status open' : 'status'}><i />{restaurant?.isOpen ? 'Open Now' : 'Closed'}</span></div>
        <div className="eyebrow">PANVEL • CHINESE KITCHEN</div>
        <h1>{restaurant?.name}</h1><p className="subtitle">{restaurant?.subtitle}</p>
        <p className="address"><MapPin size={16} />{restaurant?.address}</p>
      </section>

      <section className="menu-shell">
        <div className="sticky-tools">
          <label className="search"><Search size={19} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search fried rice, noodles, soup..." /></label>
          <nav className="chips" aria-label="Menu categories"><button className={active === 'All' ? 'active' : ''} onClick={() => setActive('All')}>All</button>{categories.map((category) => <button key={category.name} className={active === category.name ? 'active' : ''} onClick={() => setActive(category.name)}>{category.name}</button>)}</nav>
        </div>
        {visible.length ? visible.map((category) => <section className="category" key={category.name}><div className="section-heading"><div><span>EXPLORE</span><h2>{category.name}</h2></div><small>{category.items.length} items</small></div><div className="menu-grid">{category.items.map((item) => <MenuCard item={item} key={item.id} />)}</div></section>) : <div className="empty-state"><Search size={34} /><h2>No dishes found</h2><p>Try another search or category.</p></div>}
      </section>

      {itemCount > 0 && <div className="cart-bar"><div><ShoppingBag size={21} /><span><b>{itemCount} {itemCount === 1 ? 'item' : 'items'}</b><small>₹{subtotal}</small></span></div><button onClick={() => navigate('/r/hotel-samadhan/cart')}>VIEW CART <ChevronRight size={18} /></button></div>}
    </main>
  )
}
