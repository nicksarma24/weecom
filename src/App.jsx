import './App.css'
import { ProductsDashboard } from './products/ProductsDashboard'

function App() {
  return (
    <div className="app-root">
      <header className="app-header">
        <h1 className="app-title">Product Dashboard</h1>
      </header>
      <main className="app-main">
        <ProductsDashboard />
      </main>
    </div>
  )
}

export default App
