import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  addToCart, increase, decrease, removeItem, clearCart,
  setSearch, setCategory, setSort,
} from './store'

export function Navbar({ onCart }) {
  const count = useSelector((s) => s.cart.items.reduce((n, i) => n + i.qty, 0))
  return (
    <>
      <div className="announcement">FREE SHIPPING ON ORDERS OVER $50 <span aria-hidden="true">✳</span></div>
      <header className="site-header" id="top">
        <a className="brand" href="#top" aria-label="Shopzone home">shopzone<span>.</span></a>
        <nav className="main-nav" aria-label="Main navigation"><a href="#shop">Shop</a><a href="#shop">Categories</a><a href="#newsletter">Newsletter</a></nav>
        <button onClick={onCart} className="cart-trigger" aria-label={`Open cart, ${count} items`}>
          <span className="cart-icon" aria-hidden="true">▱</span><span>Cart</span><span className="cart-count">{count}</span>
        </button>
      </header>
    </>
  )
}

export function Filters({ categories }) {
  const dispatch = useDispatch()
  const f = useSelector((s) => s.filters)
  return (
    <div className="filters">
      <label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Search products" placeholder="Search products" value={f.search}
        onChange={(e) => dispatch(setSearch(e.target.value))} /></label>
      <div className="filter-controls">
        <label className="select-wrap"><span className="visually-hidden">Filter by category</span><select value={f.category} onChange={(e) => dispatch(setCategory(e.target.value))}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select><span aria-hidden="true">⌄</span></label>
        <label className="select-wrap"><span className="visually-hidden">Sort products</span><select value={f.sort} onChange={(e) => dispatch(setSort(e.target.value))}>
          <option value="none">Sort: default</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select><span aria-hidden="true">⌄</span></label>
      </div>
    </div>
  )
}

export function ProductCard({ p, index }) {
  const dispatch = useDispatch()
  const [added, setAdded] = useState(false)
  const add = () => {
    dispatch(addToCart(p))
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1200)
  }
  return (
    <article className="product-card" style={{ '--card-index': index }}>
      <div className={`product-image image-tone-${index % 4}`}>
        <span className="product-badge">{index < 3 ? 'FEATURED' : 'PRODUCT'}</span>
        <img src={p.image} alt={p.title} loading="lazy" />
        <button className="quick-add" onClick={add} aria-label={`Add ${p.title} to cart`} title="Add to cart">+</button>
      </div>
      <div className="product-info">
        <div className="product-meta"><span>{p.category}</span><span className="rating">★ {p.rating?.rate ?? '4.8'}</span></div>
        <h3>{p.title}</h3>
        <div className="product-bottom"><span className="price">${p.price.toFixed(2)}</span>
          <button className={`add-button${added ? ' is-added' : ''}`} onClick={add}>
            {added ? 'Added ✓' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  )
}

export function CartDrawer({ open, onClose }) {
  const dispatch = useDispatch()
  const items = useSelector((s) => s.cart.items)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0)

  useEffect(() => {
    if (!open) return undefined
    const closeOnEscape = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open, onClose])

  const checkout = () => {
    setOrderPlaced(true)
    dispatch(clearCart())
  }
  const close = () => { setOrderPlaced(false); onClose() }

  return (
    <div className={`drawer-layer${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <button className="drawer-scrim" onClick={close} tabIndex={open ? 0 : -1} aria-label="Close cart" />
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart">
        <div className="drawer-header"><div><p className="eyebrow">SHOPPING CART</p><h2>Cart <span>({itemCount})</span></h2></div>
          <button className="close-button" onClick={close} aria-label="Close cart">×</button></div>
        {orderPlaced ? <div className="checkout-success"><span>✳</span><h3>Checkout complete</h3><p>Thank you for your order.</p><button className="button button-dark" onClick={close}>Continue shopping</button></div> : <>
          <div className="cart-items">
            {items.length === 0 && <div className="empty-cart"><span>♡</span><h3>Your cart is empty.</h3><p>Add a product to get started.</p><button className="text-button" onClick={close}>Continue shopping <span aria-hidden="true">↗</span></button></div>}
            {items.map((i) => (
              <div key={i.id} className="cart-item">
                <div className="cart-item-image"><img src={i.image} alt="" /></div>
                <div className="cart-item-details"><p className="cart-item-category">PRODUCT</p><p className="cart-item-title">{i.title}</p><p className="cart-item-price">${i.price.toFixed(2)}</p>
                  <div className="quantity-control"><button onClick={() => dispatch(decrease(i.id))} aria-label={`Decrease quantity of ${i.title}`}>−</button><span>{i.qty}</span><button onClick={() => dispatch(increase(i.id))} aria-label={`Increase quantity of ${i.title}`}>+</button><button className="remove-item" onClick={() => dispatch(removeItem(i.id))}>Remove</button></div>
                </div>
              </div>
            ))}
          </div>
          {items.length > 0 && <div className="cart-summary"><div className="shipping-note"><span>✳</span>{total >= 50 ? ' Free shipping applied' : ` Free shipping on orders over $50. Add $${(50 - total).toFixed(2)} more`}</div><div className="subtotal"><span>Subtotal</span><strong>${total.toFixed(2)}</strong></div><p className="tax-note">Shipping and taxes calculated at checkout.</p><button className="checkout-button" onClick={checkout}>Checkout <span aria-hidden="true">↗</span></button></div>}
        </>}
      </aside>
    </div>
  )
}
