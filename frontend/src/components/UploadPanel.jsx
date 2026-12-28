import { useRef, useState } from 'react'
import {
  Contrast,
  ImagePlus,
  Loader2,
  ScanLine,
  SunMedium,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { formatBytes, SAMPLE_XRAYS } from '../services/predictionService'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

export default function UploadPanel({
  imageMeta,
  activeSampleId,
  isAnalyzing,
  onSelectFile,
  onSelectSample,
  onClear,
  onAnalyze,
  uploadError,
  onUploadError,
}) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [invert, setInvert] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [zoomed, setZoomed] = useState(false)

  const validateAndLoad = (file) => {
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      onUploadError('Please upload a JPEG, PNG, or WebP chest X-ray image.')
      return
    }
    if (file.size > MAX_SIZE_BYTES) {
      onUploadError('Image exceeds the 10 MB size limit. Please choose a smaller file.')
      return
    }
    onUploadError('')
    setInvert(false)
    setHighContrast(false)
    setZoomed(false)
    onSelectFile(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    validateAndLoad(file)
  }

  const handleSampleClick = (sample) => {
    onUploadError('')
    setInvert(false)
    setHighContrast(false)
    setZoomed(false)
    onSelectSample(sample)
  }

  const imageFilter = [
    invert ? 'invert(1)' : '',
    highContrast ? 'contrast(1.35) brightness(1.06)' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">
          Chest Radiograph
        </h2>
        {imageMeta && (
          <button
            type="button"
            onClick={() => {
              setInvert(false)
              setHighContrast(false)
              setZoomed(false)
              onClear()
            }}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        className="hidden"
        onChange={(e) => {
          validateAndLoad(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      {/* Upload zone or dark radiograph viewer */}
      {!imageMeta ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`group flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${
            isDragging
              ? 'border-teal-600 bg-teal-50/70'
              : 'border-slate-300 bg-slate-50/70 hover:border-teal-600/70 hover:bg-slate-50'
          }`}
        >
          <div
            className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl border transition ${
              isDragging
                ? 'border-teal-200 bg-teal-100 text-teal-700'
                : 'border-slate-200 bg-white text-slate-500 group-hover:border-teal-200 group-hover:text-teal-700'
            }`}
          >
            <Upload className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-900">
            Drop chest X-ray here, or{' '}
            <span className="text-teal-700 underline underline-offset-2">
              browse files
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            JPEG, PNG, or WebP &middot; Max 10 MB
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
          {/* Image Canvas */}
          <div
            className={`relative flex h-[300px] items-center justify-center bg-slate-950 ${
              zoomed ? 'overflow-auto' : 'overflow-hidden'
            }`}
          >
            <img
              src={imageMeta.previewUrl}
              alt={imageMeta.name}
              style={{
                filter: imageFilter || undefined,
                transform: zoomed ? 'scale(1.65)' : 'scale(1)',
                transformOrigin: 'center center',
              }}
              className="max-h-full max-w-full object-contain transition-transform duration-200"
            />

            {isAnalyzing && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden bg-slate-950/35">
                <div className="animate-scan-line h-1 w-full bg-gradient-to-r from-transparent via-teal-400 to-transparent shadow-[0_0_20px_rgba(45,212,191,0.85)]" />
              </div>
            )}
          </div>

          {/* Viewer Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300">
            <div className="min-w-0 truncate">
              <span className="font-medium text-slate-100">{imageMeta.name}</span>
              <span className="ml-2 text-slate-400 tabular-nums">
                {imageMeta.width ? `${imageMeta.width}×${imageMeta.height}` : ''}
                {imageMeta.size ? ` · ${formatBytes(imageMeta.size)}` : ''}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setHighContrast((v) => !v)}
                title="Toggle contrast boost"
                aria-label="Toggle contrast boost"
                className={`rounded-md p-1.5 transition ${
                  highContrast
                    ? 'bg-teal-600/30 text-teal-300'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <SunMedium className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setInvert((v) => !v)}
                title="Invert grayscale"
                aria-label="Invert grayscale"
                className={`rounded-md p-1.5 transition ${
                  invert
                    ? 'bg-teal-600/30 text-teal-300'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Contrast className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomed((v) => !v)}
                title={zoomed ? 'Reset zoom' : 'Zoom in'}
                aria-label={zoomed ? 'Reset zoom' : 'Zoom in'}
                className={`rounded-md p-1.5 transition ${
                  zoomed
                    ? 'bg-teal-600/30 text-teal-300'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {zoomed ? (
                  <ZoomOut className="h-3.5 w-3.5" />
                ) : (
                  <ZoomIn className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isAnalyzing}
                title="Replace image"
                className="ml-1 inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
              >
                <ImagePlus className="h-3 w-3" />
                Replace
              </button>
            </div>
          </div>
        </div>
      )}

      {uploadError && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {uploadError}
        </p>
      )}

      {/* Primary Action */}
      <button
        type="button"
        onClick={onAnalyze}
        disabled={!imageMeta || isAnalyzing}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing X-Ray…
          </>
        ) : (
          <>
            <ScanLine className="h-4 w-4" />
            Analyze X-Ray
          </>
        )}
      </button>

      {/* Sample Radiographs */}
      <div className="pt-1">
        <p className="mb-2.5 text-xs font-medium text-slate-500">
          Or try a sample radiograph
        </p>
        <div className="grid grid-cols-4 gap-2">
          {SAMPLE_XRAYS.map((sample) => {
            const isSelected = activeSampleId === sample.id
            return (
              <button
                key={sample.id}
                type="button"
                disabled={isAnalyzing}
                onClick={() => handleSampleClick(sample)}
                className={`group overflow-hidden rounded-lg border text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:opacity-60 ${
                  isSelected
                    ? 'border-teal-700 ring-2 ring-teal-700/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="aspect-square w-full overflow-hidden bg-slate-900">
                  <img
                    src={sample.src}
                    alt={sample.label}
                    className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="bg-white px-1.5 py-1 text-center">
                  <span className="block truncate text-[10px] font-medium text-slate-700">
                    {sample.hint === 'normal' ? 'Normal' : 'Pneumonia'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
