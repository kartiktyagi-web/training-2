import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit'

// ---- Products: fetched from a free public API ----
export const fetchProducts = createAsyncThunk('products/fetch', async () => {
  const res = await fetch('https://fakestoreapi.com/products')
  if (!res.ok) throw new Error('Could not load products')
  return res.json()
})

const products = createSlice({
  name: 'products',
  initialState: { items: [], status: 'idle' },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchProducts.pending, (s) => { s.status = 'loading' })
     .addCase(fetchProducts.fulfilled, (s, a) => { s.status = 'done'; s.items = a.payload })
     .addCase(fetchProducts.rejected, (s) => { s.status = 'error' })
  },
})

// ---- Cart: persisted in localStorage ----
const loadCart = () => {
  try { return JSON.parse(localStorage.getItem('cart')) || [] } catch { return [] }
}

const cart = createSlice({
  name: 'cart',
  initialState: { items: loadCart() },
  reducers: {
    addToCart(s, { payload: p }) {
      const found = s.items.find((i) => i.id === p.id)
      if (found) found.qty += 1
      else s.items.push({ id: p.id, title: p.title, price: p.price, image: p.image, qty: 1 })
    },
    increase(s, { payload: id }) { s.items.find((i) => i.id === id).qty += 1 },
    decrease(s, { payload: id }) {
      const item = s.items.find((i) => i.id === id)
      item.qty -= 1
      if (item.qty === 0) s.items = s.items.filter((i) => i.id !== id)
    },
    removeItem(s, { payload: id }) { s.items = s.items.filter((i) => i.id !== id) },
    clearCart(s) { s.items = [] },
  },
})

// ---- Filters: search, category, sort ----
const filters = createSlice({
  name: 'filters',
  initialState: { search: '', category: 'all', sort: 'none' },
  reducers: {
    setSearch: (s, a) => { s.search = a.payload },
    setCategory: (s, a) => { s.category = a.payload },
    setSort: (s, a) => { s.sort = a.payload },
  },
})

export const { addToCart, increase, decrease, removeItem, clearCart } = cart.actions
export const { setSearch, setCategory, setSort } = filters.actions

const store = configureStore({
  reducer: { products: products.reducer, cart: cart.reducer, filters: filters.reducer },
})

store.subscribe(() => {
  try { localStorage.setItem('cart', JSON.stringify(store.getState().cart.items)) } catch {}
})

export default store
