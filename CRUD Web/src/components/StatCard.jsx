export default function StatCard({ icon: Icon, label, value, helper, iconClassName }) {
  return (
    <article className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className={`grid size-11 shrink-0 place-items-center rounded-xl ${iconClassName}`}>
        <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-slate-500">{label}</p>
        <strong className="block truncate font-display text-xl font-extrabold text-slate-800">
          {value}
        </strong>
        <span className="block truncate text-[11px] text-slate-400">{helper}</span>
      </div>
    </article>
  )
}
