import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts } from './store'
import { Navbar, Filters, ProductCard, CartDrawer } from './components'

export default function App() {
  const dispatch = useDispatch()
  const { items, status } = useSelector((s) => s.products)
  const { search, category, sort } = useSelector((s) => s.filters)
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => { dispatch(fetchProducts()) }, [dispatch])

  const categories = useMemo(() => [...new Set(items.map((p) => p.category))], [items])

  const visible = useMemo(() => {
    let list = items.filter((p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'all' || p.category === category))
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price)
    return list
  }, [items, search, category, sort])

  return (
    <>
      <Navbar onCart={() => setCartOpen(true)} />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span /> Shop the Shopzone collection</p>
            <h1 id="hero-title">Shop online for<br /><em>everyday needs.</em></h1>
            <p className="hero-description">Browse clothing, jewelry, electronics, and other everyday products.</p>
            <a className="button button-dark" href="#shop">Browse products <span aria-hidden="true">↘</span></a>
            <div className="hero-note"><span className="note-stars">4 CATEGORIES</span><span>Clothing, jewelry, electronics, and more</span></div>
          </div>
          <div className="hero-image" role="img" aria-label="Clothing racks in a retail store">
            <div className="hero-sticker"><span>SHOP<br />ONLINE</span><b>✳</b></div>
            <div className="hero-caption"><span>SHOPZONE COLLECTION</span><span>CLOTHING · JEWELRY · TECH</span></div>
          </div>
          <div className="hero-index" aria-hidden="true">SHOP</div>
        </section>

        <section className="benefits" aria-label="Store information">
          <div><span className="benefit-icon">✳</span><span><strong>Product categories</strong><small>Clothing, jewelry, and electronics</small></span></div>
          <div><span className="benefit-icon">↗</span><span><strong>Free shipping</strong><small>On orders over $50</small></span></div>
          <div><span className="benefit-icon">♡</span><span><strong>Product ratings</strong><small>Ratings shown on each item</small></span></div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div><p className="eyebrow">Products</p><h2>Shop the <em>collection.</em></h2></div>
            <p>Browse by category, search, or sort by price.</p>
          </div>
          <Filters categories={categories} />
          <div className="results-line">
            <span>{status === 'done' ? `${visible.length} ${visible.length === 1 ? 'product' : 'products'}` : 'Products'}</span>
            <span className="results-rule" />
            <span>SHOPZONE CATALOG</span>
          </div>
          {status === 'loading' && <div className="state-panel"><span className="loader" /><p>Loading products...</p></div>}
          {status === 'error' && <div className="state-panel"><p>Products could not be loaded.</p><button className="text-button" onClick={() => dispatch(fetchProducts())}>Try again <span aria-hidden="true">↗</span></button></div>}
          {status === 'done' && visible.length === 0 && <div className="state-panel"><p>No products found.</p><span>Try another search or category.</span></div>}
          <div className="product-grid">
            {visible.map((p, index) => <ProductCard key={p.id} p={p} index={index} />)}
          </div>
        </section>

        <section className="newsletter" id="newsletter">
          <div><p className="eyebrow">Newsletter</p><h2>Product <em>updates.</em></h2><p>Sign up for store news and occasional offers.</p></div>
          <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); event.currentTarget.reset(); window.alert('Thanks for your interest.') }}>
            <label className="visually-hidden" htmlFor="newsletter-email">Email address</label>
            <input id="newsletter-email" type="email" placeholder="Email address" required />
            <button type="submit" aria-label="Subscribe to the newsletter">Subscribe <span aria-hidden="true">↗</span></button>
          </form>
        </section>
      </main>
      <footer className="site-footer"><a className="footer-brand" href="#top">shopzone<span>.</span></a><span>Clothing, jewelry, and electronics.</span><span>© 2026 Shopzone</span></footer>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}
