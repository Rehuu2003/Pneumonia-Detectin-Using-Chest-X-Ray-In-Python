import {
  AlertCircle,
  CheckCircle2,
  Download,
  Info,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { downloadReport, formatBytes } from '../services/predictionService'

export default function ResultPanel({
  imageMeta,
  result,
  isAnalyzing,
  apiError,
  onReset,
  onOpenSettings,
}) {
  const isPneumonia = result?.label === 'PNEUMONIA'

  return (
    <section className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">
          Prediction Result
        </h2>
        {result && (
          <span className="text-xs text-slate-500 tabular-nums">
            {result.latencyMs} ms
          </span>
        )}
      </div>

      {/* API Error Banner */}
      {apiError && !isAnalyzing && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Unable to reach prediction API</p>
              <p className="mt-1 text-xs leading-relaxed text-rose-700">
                {apiError}
              </p>
              <button
                type="button"
                onClick={onOpenSettings}
                className="mt-2.5 text-xs font-semibold text-rose-800 underline underline-offset-2 hover:text-rose-900"
              >
                Check API settings or switch to Demo Mode
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isAnalyzing && (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
          <p className="mt-4 text-sm font-semibold text-slate-900">
            Running classification…
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Evaluating chest radiograph features
          </p>
        </div>
      )}

      {/* Empty State */}
      {!isAnalyzing && !result && !apiError && (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/60 px-6 py-10 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            No analysis yet
          </p>
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
            Upload a chest X-ray image or pick a sample radiograph on the left,
            then click <span className="font-medium text-slate-700">Analyze X-Ray</span>.
          </p>
          <div className="mt-6 flex items-center gap-3 text-[11px] font-medium text-slate-400">
            <span>1. Upload</span>
            <span className="text-slate-300">→</span>
            <span>2. Analyze</span>
            <span className="text-slate-300">→</span>
            <span>3. Review</span>
          </div>
        </div>
      )}

      {/* Result Card */}
      {!isAnalyzing && result && (
        <div className="flex flex-col gap-4">
          {/* Verdict Banner */}
          <div
            className={`rounded-xl border p-5 ${
              isPneumonia
                ? 'border-rose-200 bg-rose-50/80'
                : 'border-emerald-200 bg-emerald-50/80'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    isPneumonia
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {isPneumonia ? (
                    <ShieldAlert className="h-5 w-5" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <span
                    className={`inline-block text-[11px] font-semibold tracking-wider uppercase ${
                      isPneumonia ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    Classification
                  </span>
                  <h3
                    className={`mt-0.5 text-xl font-bold tracking-tight ${
                      isPneumonia ? 'text-rose-950' : 'text-emerald-950'
                    }`}
                  >
                    {isPneumonia ? 'Pneumonia Detected' : 'Normal'}
                  </h3>
                </div>
              </div>

              <div className="text-right">
                <span className="block text-[11px] font-medium text-slate-500">
                  Confidence
                </span>
                <span
                  className={`text-2xl font-bold tracking-tight tabular-nums ${
                    isPneumonia ? 'text-rose-700' : 'text-emerald-700'
                  }`}
                >
                  {result.confidence.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Class Probability Breakdown */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="mb-3 text-xs font-semibold text-slate-700">
              Class Probabilities
            </p>
            <div className="flex flex-col gap-3.5">
              {/* Normal bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Normal</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {result.probabilities.NORMAL.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${result.probabilities.NORMAL}%` }}
                  />
                </div>
              </div>

              {/* Pneumonia bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">Pneumonia</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {result.probabilities.PNEUMONIA.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-rose-500 transition-all duration-500"
                    style={{ width: `${result.probabilities.PNEUMONIA}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Scan Summary Details */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
            <div>
              <span className="block text-slate-500">Inference Mode</span>
              <span className="mt-0.5 block font-medium text-slate-900">
                {result.source === 'api' ? result.modelName : 'Demo Mode'}
              </span>
            </div>
            <div>
              <span className="block text-slate-500">Analyzed At</span>
              <span className="mt-0.5 block font-medium text-slate-900 tabular-nums">
                {new Date(result.analyzedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <div className="min-w-0">
              <span className="block text-slate-500">Image File</span>
              <span className="mt-0.5 block truncate font-medium text-slate-900">
                {imageMeta?.name || '—'}
              </span>
            </div>
            <div>
              <span className="block text-slate-500">Resolution / Size</span>
              <span className="mt-0.5 block font-medium text-slate-900 tabular-nums">
                {imageMeta?.width ? `${imageMeta.width}×${imageMeta.height}` : '—'}
                {imageMeta?.size ? ` · ${formatBytes(imageMeta.size)}` : ''}
              </span>
            </div>
          </div>

          {/* Honest Demo Notice */}
          {result.source === 'demo' && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              <p className="leading-relaxed">
                Simulated result for UI preview.{' '}
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="font-semibold underline underline-offset-2 hover:text-amber-950"
                >
                  Connect your Python ML API
                </button>{' '}
                to run real model predictions.
              </p>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
            <button
              type="button"
              onClick={() => downloadReport({ imageMeta, result })}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Download Report
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Analyze Another
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
