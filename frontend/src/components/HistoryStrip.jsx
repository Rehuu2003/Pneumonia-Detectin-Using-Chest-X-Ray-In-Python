import { Trash2 } from 'lucide-react'

export default function HistoryStrip({ items, onSelectItem, onClearHistory }) {
  if (!items.length) return null

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Recent Scans</h2>
          <p className="text-xs text-slate-500">
            Session history ({items.length})
          </p>
        </div>
        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear history
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const isPneumonia = item.result.label === 'PNEUMONIA'
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 text-left transition hover:border-slate-300 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                <img
                  src={item.imageMeta.previewUrl}
                  alt={item.imageMeta.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-slate-900">
                  {item.imageMeta.name}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isPneumonia
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {isPneumonia ? 'Pneumonia' : 'Normal'}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                    {item.result.confidence.toFixed(1)}%
                  </span>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
