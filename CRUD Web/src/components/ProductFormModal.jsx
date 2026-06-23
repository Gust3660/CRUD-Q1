import { PackagePlus, Save, X } from 'lucide-react'
import { useState } from 'react'
import { PRODUCT_CATEGORIES } from '../data/products'
import { normalizeText } from '../utils/products'

const EMPTY_PRODUCT = {
  name: '',
  category: '',
  price: '',
  stock: '',
  sku: '',
  description: '',
}

function FieldError({ name, message }) {
  return (
    <small id={`${name}-error`} className="mt-1 block min-h-4 text-[11px] font-medium text-rose-600">
      {message}
    </small>
  )
}

export default function ProductFormModal({ product, products, onClose, onSave }) {
  const [form, setForm] = useState(() =>
    product
      ? {
          name: product.name,
          category: product.category,
          price: String(product.price),
          stock: String(product.stock),
          sku: product.sku ?? '',
          description: product.description ?? '',
        }
      : EMPTY_PRODUCT,
  )
  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  const validate = () => {
    const nextErrors = {}

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Escribe al menos 2 caracteres.'
    }
    if (!form.category) {
      nextErrors.category = 'Selecciona una categoría.'
    }
    if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      nextErrors.price = 'Ingresa un precio válido mayor o igual a 0.'
    }
    if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
      nextErrors.stock = 'Ingresa un número entero mayor o igual a 0.'
    }

    const normalizedSku = normalizeText(form.sku)
    const duplicateSku = normalizedSku && products.some(
      (item) => item.id !== product?.id && normalizeText(item.sku) === normalizedSku,
    )
    if (duplicateSku) {
      nextErrors.sku = 'Este SKU ya pertenece a otro producto.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return

    setIsSaving(true)
    const wasSaved = await onSave({
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      sku: form.sku.trim().toUpperCase(),
      description: form.description.trim(),
    })
    if (!wasSaved) setIsSaving(false)
  }

  const inputClass = (name) =>
    `h-10.5 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 transition placeholder:text-slate-400 hover:border-slate-400 ${
      errors[name]
        ? 'border-rose-500 shadow-[0_0_0_3px_rgb(244_63_94/0.08)]'
        : 'border-slate-300'
    }`

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-[3px]"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <section
        className="my-auto w-full max-w-155 overflow-hidden rounded-2xl bg-white shadow-2xl shadow-slate-950/25"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <form onSubmit={handleSubmit} noValidate>
          <header className="flex items-center justify-between border-b border-slate-200 px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-indigo-100 text-indigo-600">
                <PackagePlus size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10px] font-extrabold tracking-widest text-indigo-600 uppercase">Inventario</p>
                <h2 id="product-modal-title" className="font-display text-xl font-extrabold text-slate-800">
                  {product ? 'Editar producto' : 'Nuevo producto'}
                </h2>
              </div>
            </div>
            <button
              className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              type="button"
              onClick={onClose}
              aria-label="Cerrar formulario"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </header>

          <div className="grid grid-cols-1 gap-x-5 gap-y-1 px-5 py-5 sm:grid-cols-2 sm:px-6">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-600" htmlFor="product-name">
                Nombre del producto <span className="text-rose-500">*</span>
              </label>
              <input
                id="product-name"
                name="name"
                className={inputClass('name')}
                value={form.name}
                onChange={updateField}
                maxLength={60}
                placeholder="Ej. Teclado mecánico"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'name-error' : undefined}
                autoFocus
                required
              />
              <FieldError name="name" message={errors.name} />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600" htmlFor="product-category">
                Categoría <span className="text-rose-500">*</span>
              </label>
              <select
                id="product-category"
                name="category"
                className={inputClass('category')}
                value={form.category}
                onChange={updateField}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'category-error' : undefined}
                required
              >
                <option value="">Selecciona una opción</option>
                {PRODUCT_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
              <FieldError name="category" message={errors.category} />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600" htmlFor="product-price">
                Precio (MXN) <span className="text-rose-500">*</span>
              </label>
              <input
                id="product-price"
                name="price"
                className={inputClass('price')}
                value={form.price}
                onChange={updateField}
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                aria-invalid={Boolean(errors.price)}
                aria-describedby={errors.price ? 'price-error' : undefined}
                required
              />
              <FieldError name="price" message={errors.price} />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600" htmlFor="product-stock">
                Existencias <span className="text-rose-500">*</span>
              </label>
              <input
                id="product-stock"
                name="stock"
                className={inputClass('stock')}
                value={form.stock}
                onChange={updateField}
                type="number"
                min="0"
                step="1"
                placeholder="0"
                aria-invalid={Boolean(errors.stock)}
                aria-describedby={errors.stock ? 'stock-error' : undefined}
                required
              />
              <FieldError name="stock" message={errors.stock} />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600" htmlFor="product-sku">SKU</label>
              <input
                id="product-sku"
                name="sku"
                className={inputClass('sku')}
                value={form.sku}
                onChange={updateField}
                maxLength={20}
                placeholder="Ej. TEC-001"
                aria-invalid={Boolean(errors.sku)}
                aria-describedby={errors.sku ? 'sku-error' : undefined}
              />
              <FieldError name="sku" message={errors.sku} />
            </div>

            <div className="sm:col-span-2">
              <div className="mb-1.5 flex items-center justify-between gap-4">
                <label className="text-xs font-bold text-slate-600" htmlFor="product-description">Descripción</label>
                <span className="text-[11px] text-slate-400">{form.description.length}/160</span>
              </div>
              <textarea
                id="product-description"
                name="description"
                className="min-h-21 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 transition placeholder:text-slate-400 hover:border-slate-400"
                value={form.description}
                onChange={updateField}
                maxLength={160}
                rows={3}
                placeholder="Agrega una descripción breve..."
              />
              <FieldError name="description" />
            </div>
          </div>

          <footer className="flex justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
            <button
              className="min-h-10.5 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
              type="button"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              className="inline-flex min-h-10.5 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
              type="submit"
              disabled={isSaving}
            >
              <Save size={17} aria-hidden="true" />
              {isSaving ? 'Guardando...' : 'Guardar producto'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}
