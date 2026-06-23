import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Banknote,
  Boxes,
  Database,
  LoaderCircle,
  Plus,
  RefreshCw,
  Search,
  ServerOff,
  Warehouse,
} from 'lucide-react'
import { ToastContainer, toast } from 'react-toastify'
import DeleteModal from './components/DeleteModal'
import ProductFormModal from './components/ProductFormModal'
import ProductTable from './components/ProductTable'
import Sidebar from './components/Sidebar'
import StatCard from './components/StatCard'
import {
  createProduct as createProductRequest,
  deleteProduct as deleteProductRequest,
  getProducts,
  updateProduct as updateProductRequest,
} from './services/api'
import { formatMoney, normalizeText } from './utils/products'

export default function App() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [requestVersion, setRequestVersion] = useState(0)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [formProduct, setFormProduct] = useState(undefined)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)

  useEffect(() => {
    let isActive = true

    getProducts()
      .then((data) => {
        if (!isActive) return
        setProducts(data)
        setLoadError('')
      })
      .catch((error) => {
        if (!isActive) return
        setLoadError(error.message)
        toast.error('No fue posible conectar con el backend')
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [requestVersion])

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))].sort((a, b) => a.localeCompare(b, 'es')),
    [products],
  )
  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : 'all'

  const visibleProducts = useMemo(() => {
    const normalizedSearch = normalizeText(search)

    return products.filter((product) => {
      const searchableText = normalizeText(`${product.name} ${product.category} ${product.sku ?? ''}`)
      const matchesSearch = searchableText.includes(normalizedSearch)
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory
      return matchesSearch && matchesCategory
    })
  }, [activeCategory, products, search])

  const stats = useMemo(() => {
    const totalUnits = products.reduce((sum, product) => sum + product.stock, 0)
    const inventoryValue = products.reduce(
      (sum, product) => sum + product.price * product.stock,
      0,
    )
    const lowStock = products.filter((product) => product.stock <= 5).length

    return { totalUnits, inventoryValue, lowStock }
  }, [products])

  const openCreateForm = () => {
    setFormProduct(undefined)
    setIsFormOpen(true)
  }

  const openEditForm = (product) => {
    setFormProduct(product)
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setFormProduct(undefined)
  }

  const saveProduct = async (productData) => {
    try {
      if (formProduct) {
        const updatedProduct = await updateProductRequest(formProduct.id, productData)
        setProducts((current) =>
          current.map((product) =>
            product.id === updatedProduct.id ? updatedProduct : product,
          ),
        )
        toast.success('Producto actualizado correctamente')
      } else {
        const createdProduct = await createProductRequest(productData)
        setProducts((current) => [createdProduct, ...current])
        toast.success('Producto agregado correctamente')
      }

      closeForm()
      return true
    } catch (error) {
      toast.error(error.message)
      return false
    }
  }

  const deleteProduct = async () => {
    if (!productToDelete) return

    try {
      await deleteProductRequest(productToDelete.id)
      setProducts((current) => current.filter((product) => product.id !== productToDelete.id))
      setProductToDelete(null)
      toast.success('Producto eliminado correctamente')
    } catch (error) {
      toast.error(error.message)
    }
  }

  const retryConnection = () => {
    setLoadError('')
    setIsLoading(true)
    setRequestVersion((current) => current + 1)
  }

  const isFiltering = search.trim() !== '' || activeCategory !== 'all'
  const visibleCountLabel = `${visibleProducts.length} ${visibleProducts.length === 1 ? 'producto encontrado' : 'productos encontrados'}`
  const totalCountLabel = `${products.length} ${products.length === 1 ? 'producto registrado' : 'productos registrados'}`

  return (
    <div className="min-h-screen">
      <Sidebar />

      <main className="min-h-screen px-4 pt-25 pb-7 md:ml-59 md:px-8 md:pt-10 lg:px-14">
        <header className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-[11px] font-extrabold tracking-[0.13em] text-indigo-600 uppercase">
              Panel de administración
            </p>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl">
              Inventario
            </h1>
            <p className="mt-1 text-sm text-slate-500 sm:text-base">
              Controla tus productos y existencias en un solo lugar.
            </p>
          </div>
          <button
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 sm:w-auto"
            type="button"
            onClick={openCreateForm}
          >
            <Plus size={18} strokeWidth={2.5} aria-hidden="true" />
            Nuevo producto
          </button>
        </header>

        <section
          id="resumen"
          className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Resumen del inventario"
        >
          <StatCard
            icon={Boxes}
            label="Productos"
            value={products.length}
            helper="registros activos"
            iconClassName="bg-blue-50 text-blue-600"
          />
          <StatCard
            icon={Warehouse}
            label="Unidades"
            value={new Intl.NumberFormat('es-MX').format(stats.totalUnits)}
            helper="en existencia"
            iconClassName="bg-violet-50 text-violet-600"
          />
          <StatCard
            icon={Banknote}
            label="Valor del inventario"
            value={formatMoney(stats.inventoryValue)}
            helper="precio × existencias"
            iconClassName="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            icon={AlertTriangle}
            label="Stock bajo"
            value={stats.lowStock}
            helper="5 unidades o menos"
            iconClassName="bg-orange-50 text-orange-600"
          />
        </section>

        <section
          id="inventario"
          className="mt-5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm shadow-slate-200/50"
        >
          <header className="flex flex-col gap-5 border-b border-slate-200 px-5 py-5 lg:flex-row lg:items-center lg:justify-between lg:px-6">
            <div className="shrink-0">
              <h2 className="font-display text-lg font-extrabold text-slate-800">Productos</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {isFiltering ? visibleCountLabel : totalCountLabel}
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto">
              <label className="relative flex-1 lg:w-72">
                <span className="sr-only">Buscar productos</span>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  size={17}
                  aria-hidden="true"
                />
                <input
                  className="h-10.5 w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9.5 text-sm text-slate-800 transition placeholder:text-slate-400 hover:border-slate-400"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar por nombre, categoría o SKU..."
                  autoComplete="off"
                />
              </label>
              <label>
                <span className="sr-only">Filtrar por categoría</span>
                <select
                  className="h-10.5 w-full min-w-48 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-700 transition hover:border-slate-400"
                  value={activeCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                >
                  <option value="all">Todas las categorías</option>
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
            </div>
          </header>

          {isLoading ? (
            <div className="grid min-h-72 place-items-center px-6 py-16 text-center">
              <div>
                <LoaderCircle className="mx-auto animate-spin text-indigo-600" size={34} aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-slate-500">Cargando inventario...</p>
              </div>
            </div>
          ) : loadError ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-rose-50 text-rose-600">
                <ServerOff size={30} aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-extrabold text-slate-800">Backend no disponible</h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-slate-500">{loadError}</p>
              <button
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700"
                type="button"
                onClick={retryConnection}
              >
                <RefreshCw size={16} aria-hidden="true" />
                Reintentar conexión
              </button>
            </div>
          ) : (
            <ProductTable
              products={visibleProducts}
              isFiltering={isFiltering}
              onEdit={openEditForm}
              onDelete={setProductToDelete}
              onAdd={openCreateForm}
            />
          )}
        </section>

        <footer className="flex items-center justify-end gap-1.5 pt-5 text-right text-xs text-slate-400">
          <Database size={14} aria-hidden="true" />
          Datos almacenados en la base SQLite del servidor.
        </footer>
      </main>

      {isFormOpen && (
        <ProductFormModal
          key={formProduct?.id ?? 'new-product'}
          product={formProduct}
          products={products}
          onClose={closeForm}
          onSave={saveProduct}
        />
      )}

      {productToDelete && (
        <DeleteModal
          product={productToDelete}
          onCancel={() => setProductToDelete(null)}
          onConfirm={deleteProduct}
        />
      )}

      <ToastContainer
        position="bottom-right"
        autoClose={2800}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
    </div>
  )
}
