import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addProduct, deleteProduct, fetchProducts, updateProduct } from './api'

const DEFAULT_LIMIT = 10

export function ProductsDashboard() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [dialog, setDialog] = useState(null) // { type: 'add'|'edit'|'delete', product }

  const queryKey = useMemo(() => ['products', { page, limit: DEFAULT_LIMIT, search, category }], [page, search, category])

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey,
    queryFn: () => fetchProducts({ page, limit: DEFAULT_LIMIT, search: search.trim(), category }),
    keepPreviousData: true,
  })

  const addMut = useMutation({
    mutationFn: addProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  })
  const editMut = useMutation({
    mutationFn: ({ id, payload }) => updateProduct(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  })
  const delMut = useMutation({
    mutationFn: (id) => deleteProduct(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  })

  const products = data?.products ?? []
  const total = data?.total ?? 0
  const pageCount = Math.ceil(total / DEFAULT_LIMIT) || 1

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="row grow">
          <input
            className="input grow"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => { setPage(0); setSearch(e.target.value) }}
          />
          <select className="select" value={category} onChange={(e) => { setPage(0); setCategory(e.target.value) }}>
            <option value="all">All categories</option>
            {/* Minimal static list improves UX without extra API call */}
            <option value="smartphones">smartphones</option>
            <option value="laptops">laptops</option>
            <option value="fragrances">fragrances</option>
            <option value="skincare">skincare</option>
            <option value="groceries">groceries</option>
          </select>
        </div>
        <div className="row">
          <button className="btn" onClick={() => setDialog({ type: 'add' })}>Add Product</button>
        </div>
      </div>
      <div className="panel-body">
        {isLoading ? (
          <p className="muted">Loading products...</p>
        ) : isError ? (
          <p className="muted">Error: {String(error?.message || 'Failed to load')}</p>
        ) : products.length === 0 ? (
          <p className="muted">No products found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td>{p.title}</td>
                    <td>${Number(p.price).toFixed(2)}</td>
                    <td>{p.category}</td>
                    <td>{p.stock}</td>
                    <td>
                      <div className="row">
                        <button className="btn secondary" onClick={() => setDialog({ type: 'edit', product: p })}>Edit</button>
                        <button className="btn danger" onClick={() => setDialog({ type: 'delete', product: p })}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn secondary" disabled={page === 0 || isFetching} onClick={() => setPage(p => Math.max(0, p - 1))}>Previous</button>
          <div className="spacer" />
          <span className="muted">Page {page + 1} of {pageCount} {isFetching ? '(updating...)' : ''}</span>
          <div className="spacer" />
          <button className="btn secondary" disabled={page + 1 >= pageCount || isFetching} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      </div>

      {dialog && dialog.type === 'add' && (
        <Dialog onClose={() => setDialog(null)} title="Add Product">
          <ProductForm
            onCancel={() => setDialog(null)}
            onSubmit={async (values) => {
              await addMut.mutateAsync(values)
              setDialog(null)
            }}
            submitting={addMut.isPending}
          />
        </Dialog>
      )}

      {dialog && dialog.type === 'edit' && (
        <Dialog onClose={() => setDialog(null)} title={`Edit: ${dialog.product.title}`}>
          <ProductForm
            initialValues={dialog.product}
            onCancel={() => setDialog(null)}
            onSubmit={async (values) => {
              await editMut.mutateAsync({ id: dialog.product.id, payload: values })
              setDialog(null)
            }}
            submitting={editMut.isPending}
          />
        </Dialog>
      )}

      {dialog && dialog.type === 'delete' && (
        <Dialog onClose={() => setDialog(null)} title={`Delete: ${dialog.product.title}`}>
          <div className="dialog-body">
            <p>Are you sure you want to delete this product?</p>
          </div>
          <div className="dialog-footer">
            <button className="btn secondary" onClick={() => setDialog(null)}>Cancel</button>
            <button className="btn danger" onClick={async () => { await delMut.mutateAsync(dialog.product.id); setDialog(null) }}>Delete</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}

function Dialog({ title, onClose, children }) {
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">{title}</div>
        {children}
      </div>
    </div>
  )
}

function ProductForm({ initialValues, onSubmit, onCancel, submitting }) {
  const [values, setValues] = useState({
    title: initialValues?.title || '',
    price: initialValues?.price || 0,
    category: initialValues?.category || '',
    stock: initialValues?.stock || 0,
    description: initialValues?.description || '',
  })

  return (
    <>
      <div className="dialog-body">
        <label>
          <div className="muted">Title</div>
          <input className="input" value={values.title} onChange={(e) => setValues(v => ({ ...v, title: e.target.value }))} />
        </label>
        <label>
          <div className="muted">Price</div>
          <input type="number" className="input" value={values.price} onChange={(e) => setValues(v => ({ ...v, price: Number(e.target.value) }))} />
        </label>
        <label>
          <div className="muted">Category</div>
          <input className="input" value={values.category} onChange={(e) => setValues(v => ({ ...v, category: e.target.value }))} />
        </label>
        <label>
          <div className="muted">Stock</div>
          <input type="number" className="input" value={values.stock} onChange={(e) => setValues(v => ({ ...v, stock: Number(e.target.value) }))} />
        </label>
        <label>
          <div className="muted">Description</div>
          <textarea className="input" rows={3} value={values.description} onChange={(e) => setValues(v => ({ ...v, description: e.target.value }))} />
        </label>
      </div>
      <div className="dialog-footer">
        <button className="btn secondary" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button className="btn" onClick={() => onSubmit(values)} disabled={submitting}>Save</button>
      </div>
    </>
  )
}


