import { PackageOpen, PencilLine, Trash2 } from 'lucide-react'
import {
  formatMoney,
  getAvatarGradient,
  getProductInitials,
  getStockState,
} from '../utils/products'

function ProductRow({ product, onEdit, onDelete }) {
  const stockState = getStockState(product.stock)

  return (
    <tr className="border-t border-slate-100 transition hover:bg-slate-50/70">
      <td className="py-4 pr-4 pl-6">
        <div className="flex min-w-52 items-center gap-3">
          <span
            className="grid size-10 shrink-0 place-items-center rounded-xl text-xs font-extrabold text-white shadow-sm"
            style={{ background: getAvatarGradient(product.category) }}
            aria-hidden="true"
          >
            {getProductInitials(product.name)}
          </span>
          <div className="min-w-0">
            <strong className="block max-w-56 truncate text-sm font-bold text-slate-800" title={product.name}>
              {product.name}
            </strong>
            <span className="mt-0.5 block text-xs text-slate-400">{product.sku || 'Sin SKU'}</span>
          </div>
        </div>
      </td>
      <td className="px-4 py-4 text-sm text-slate-600">{product.category}</td>
      <td className="px-4 py-4 text-sm font-bold whitespace-nowrap text-slate-800">
        {formatMoney(product.price)}
      </td>
      <td className={`px-4 py-4 text-sm ${product.stock <= 5 ? 'font-bold text-orange-700' : 'text-slate-600'}`}>
        {product.stock}
      </td>
      <td className="px-4 py-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold before:size-1.5 before:rounded-full ${stockState.className}`}
        >
          {stockState.label}
        </span>
      </td>
      <td className="py-4 pr-6 pl-4 text-right">
        <div className="inline-flex gap-1">
          <button
            className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-indigo-100 hover:text-indigo-700"
            type="button"
            onClick={() => onEdit(product)}
            aria-label={`Editar ${product.name}`}
            title="Editar"
          >
            <PencilLine size={17} aria-hidden="true" />
          </button>
          <button
            className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
            type="button"
            onClick={() => onDelete(product)}
            aria-label={`Eliminar ${product.name}`}
            title="Eliminar"
          >
            <Trash2 size={17} aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  )
}

export default function ProductTable({ products, isFiltering, onEdit, onDelete, onAdd }) {
  if (products.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-indigo-100 text-indigo-600">
          <PackageOpen size={30} strokeWidth={1.7} aria-hidden="true" />
        </div>
        <h3 className="font-display text-base font-extrabold text-slate-800">
          {isFiltering ? 'No encontramos coincidencias' : 'Aún no hay productos'}
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-slate-500">
          {isFiltering
            ? 'Prueba con otro término de búsqueda o cambia el filtro de categoría.'
            : 'Agrega tu primer producto para comenzar a administrar el inventario.'}
        </p>
        {!isFiltering && (
          <button
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            type="button"
            onClick={onAdd}
          >
            Agregar producto
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="bg-slate-50/80 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">
            <th className="py-3.5 pr-4 pl-6" scope="col">Producto</th>
            <th className="px-4 py-3.5" scope="col">Categoría</th>
            <th className="px-4 py-3.5" scope="col">Precio</th>
            <th className="px-4 py-3.5" scope="col">Existencias</th>
            <th className="px-4 py-3.5" scope="col">Estado</th>
            <th className="py-3.5 pr-6 pl-4" scope="col">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
