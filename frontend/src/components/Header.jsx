import { Activity, Settings2 } from 'lucide-react'

export default function Header({ useDemoMode, apiUrl, onOpenSettings }) {
  const isLive = !useDemoMode && Boolean(apiUrl?.trim())

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white shadow-xs">
            <Activity className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight text-slate-900">
              PneumoScan
            </span>
            <span className="block text-xs text-slate-500">
              Chest X-Ray Analysis
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          aria-label="Configure prediction API"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isLive ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          <span>{isLive ? 'Live API' : 'Demo Mode'}</span>
          <Settings2 className="h-3.5 w-3.5 text-slate-400" />
        </button>
      </div>
    </header>
  )
}
