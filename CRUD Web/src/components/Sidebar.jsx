import { BarChart3, Boxes, Layers3 } from 'lucide-react'

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex h-[72px] w-full items-center bg-slate-900 px-5 text-slate-300 md:h-screen md:w-59 md:flex-col md:items-stretch md:px-5 md:py-8">
      <a
        className="flex items-center gap-3 px-2 font-display text-xl font-extrabold text-white"
        href="#inventario"
        aria-label="Stockly, inicio"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-indigo-700 shadow-lg shadow-violet-950/30">
          <Layers3 size={21} aria-hidden="true" />
        </span>
        Stockly
      </a>

      <nav className="mt-12 hidden space-y-2 md:block" aria-label="Navegación principal">
        <a
          className="flex items-center gap-3 rounded-xl border-l-3 border-violet-400 bg-violet-500/15 px-3.5 py-3 text-sm font-bold text-white"
          href="#inventario"
        >
          <Boxes size={19} aria-hidden="true" />
          Inventario
        </a>
        <a
          className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
          href="#resumen"
        >
          <BarChart3 size={19} aria-hidden="true" />
          Resumen
        </a>
      </nav>

      <div className="mt-auto hidden rounded-xl border border-white/8 bg-white/4 p-4 md:block">
        <p className="text-sm font-bold text-white">Práctica #3</p>
        <p className="mt-0.5 text-xs text-slate-500">CRUD frontend con React</p>
      </div>
    </aside>
  )
}
