import axios from 'axios'

const api = axios.create({ baseURL: 'https://dummyjson.com' })

export async function fetchProducts({ page, limit, search, category }) {
  const skip = page * limit
  const params = new URLSearchParams()
  params.set('limit', String(limit))
  params.set('skip', String(skip))
  // Bonus: artificial delay
  params.set('delay', '800')

  const url = search
    ? `/products/search?${params.toString()}&q=${encodeURIComponent(search)}`
    : `/products?${params.toString()}`

  const { data } = await api.get(url)
  const products = data.products || []
  const filtered = category && category !== 'all'
    ? products.filter(p => p.category === category)
    : products
  return { products: filtered, total: data.total }
}

export async function addProduct(payload) {
  const { data } = await api.post('/products/add', payload, {
    headers: { 'Content-Type': 'application/json' },
  })
  return data
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/products/${id}` , payload, {
    headers: { 'Content-Type': 'application/json' },
  })
  return data
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`)
  return data
}


