import { Trash2, X } from 'lucide-react'

export default function DeleteModal({ product, onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-[3px]"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onCancel()}
      onKeyDown={(event) => event.key === 'Escape' && onCancel()}
    >
      <section
        className="relative w-full max-w-105 rounded-2xl bg-white p-7 text-center shadow-2xl shadow-slate-950/25"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        aria-describedby="delete-modal-copy"
      >
        <button
          className="absolute top-4 right-4 grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          type="button"
          onClick={onCancel}
          aria-label="Cerrar confirmación"
        >
          <X size={17} aria-hidden="true" />
        </button>
        <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-rose-50 text-rose-600">
          <Trash2 size={24} aria-hidden="true" />
        </div>
        <h2 id="delete-modal-title" className="font-display text-xl font-extrabold text-slate-800">
          Eliminar producto
        </h2>
        <p id="delete-modal-copy" className="mt-2 text-sm leading-6 text-slate-500">
          ¿Seguro que deseas eliminar <strong className="text-slate-700">“{product.name}”</strong>?
          Esta acción no se puede deshacer.
        </p>
        <div className="mt-6 flex justify-center gap-2.5">
          <button
            className="min-h-10.5 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
            type="button"
            onClick={onCancel}
            autoFocus
          >
            Cancelar
          </button>
          <button
            className="min-h-10.5 flex-1 rounded-xl bg-rose-600 px-4 text-sm font-bold text-white shadow-lg shadow-rose-600/20 transition hover:-translate-y-0.5 hover:bg-rose-700"
            type="button"
            onClick={onConfirm}
          >
            Sí, eliminar
          </button>
        </div>
      </section>
    </div>
  )
}
