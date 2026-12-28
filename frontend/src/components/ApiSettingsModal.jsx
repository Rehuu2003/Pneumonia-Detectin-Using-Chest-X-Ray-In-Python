import { useEffect, useState } from 'react'
import { Server, X } from 'lucide-react'

export default function ApiSettingsModal({
  isOpen,
  apiUrl,
  useDemoMode,
  onClose,
  onSave,
}) {
  const [draftUrl, setDraftUrl] = useState(apiUrl)
  const [draftDemo, setDraftDemo] = useState(useDemoMode)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setDraftUrl(apiUrl)
      setDraftDemo(useDemoMode)
      setError('')
    }
  }, [isOpen, apiUrl, useDemoMode])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!draftDemo) {
      const trimmed = draftUrl.trim()
      if (!trimmed) {
        setError('Please enter a prediction endpoint URL or enable Demo Mode.')
        return
      }
      try {
        new URL(trimmed)
      } catch {
        setError('Please enter a valid URL (e.g. http://localhost:8000/predict).')
        return
      }
    }
    onSave({ apiUrl: draftUrl.trim(), useDemoMode: draftDemo })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-settings-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Server className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="api-settings-title"
                className="text-sm font-semibold text-slate-900"
              >
                Prediction Backend Settings
              </h2>
              <p className="text-xs text-slate-500">
                Connect your Python ML API or use Demo Mode
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setDraftDemo(true)
                setError('')
              }}
              className={`rounded-md py-1.5 text-xs font-semibold transition ${
                draftDemo
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Demo Mode
            </button>
            <button
              type="button"
              onClick={() => setDraftDemo(false)}
              className={`rounded-md py-1.5 text-xs font-semibold transition ${
                !draftDemo
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Python API
            </button>
          </div>

          {draftDemo ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-800">
              Demo Mode simulates predictions locally so you can preview the
              interface before connecting your trained Python model.
            </div>
          ) : (
            <div>
              <label
                htmlFor="api-url-input"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                POST Endpoint URL
              </label>
              <input
                id="api-url-input"
                type="url"
                value={draftUrl}
                onChange={(e) => {
                  setDraftUrl(e.target.value)
                  setError('')
                }}
                placeholder="http://localhost:8000/predict"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                Expects <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">multipart/form-data</code> with
                field <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">file</code> and JSON response
                like <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">{`{ "prediction": "PNEUMONIA", "confidence": 0.94 }`}</code>.
              </p>
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-rose-600">{error}</p>
          )}

          <div className="mt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white transition hover:bg-teal-800"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
