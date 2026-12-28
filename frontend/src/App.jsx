import { useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import UploadPanel from './components/UploadPanel'
import ResultPanel from './components/ResultPanel'
import HistoryStrip from './components/HistoryStrip'
import ApiSettingsModal from './components/ApiSettingsModal'
import { analyzeXRay } from './services/predictionService'

const DEFAULT_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/predict'
const STORAGE_KEY_API_URL = 'pneumoscan_api_url'
const STORAGE_KEY_DEMO_MODE = 'pneumoscan_demo_mode'

function readImageDimensions(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => resolve({ width: 0, height: 0 })
    img.src = src
  })
}

export default function App() {
  const [apiUrl, setApiUrl] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_API_URL) || DEFAULT_API_URL
    } catch {
      return DEFAULT_API_URL
    }
  })

  const [useDemoMode, setUseDemoMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DEMO_MODE)
      return saved === null ? true : saved === 'true'
    } catch {
      return true
    }
  })

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [imageMeta, setImageMeta] = useState(null)
  const [activeSampleId, setActiveSampleId] = useState(null)
  const [sampleHint, setSampleHint] = useState(null)
  const [result, setResult] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [apiError, setApiError] = useState('')
  const [history, setHistory] = useState([])

  const objectUrlsRef = useRef(new Set())

  useEffect(() => {
    const urls = objectUrlsRef.current
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    }
  }, [])

  const handleSaveSettings = ({ apiUrl: nextUrl, useDemoMode: nextDemo }) => {
    setApiUrl(nextUrl)
    setUseDemoMode(nextDemo)
    setApiError('')
    try {
      localStorage.setItem(STORAGE_KEY_API_URL, nextUrl)
      localStorage.setItem(STORAGE_KEY_DEMO_MODE, String(nextDemo))
    } catch {
      // ignore storage errors
    }
  }

  const handleSelectFile = async (file) => {
    const previewUrl = URL.createObjectURL(file)
    objectUrlsRef.current.add(previewUrl)
    const { width, height } = await readImageDimensions(previewUrl)

    setSelectedFile(file)
    setActiveSampleId(null)
    setSampleHint(null)
    setResult(null)
    setApiError('')
    setImageMeta({
      name: file.name,
      size: file.size,
      width,
      height,
      previewUrl,
    })
  }

  const handleSelectSample = async (sample) => {
    const { width, height } = await readImageDimensions(sample.src)
    let file = null
    let size = 0

    try {
      const res = await fetch(sample.src)
      const blob = await res.blob()
      size = blob.size
      file = new File([blob], sample.name, { type: blob.type || 'image/jpeg' })
    } catch {
      // Demo mode still works using sample metadata
    }

    setSelectedFile(file)
    setActiveSampleId(sample.id)
    setSampleHint(sample.hint)
    setResult(null)
    setApiError('')
    setImageMeta({
      name: sample.name,
      size,
      width,
      height,
      previewUrl: sample.src,
    })
  }

  const handleClear = () => {
    setSelectedFile(null)
    setImageMeta(null)
    setActiveSampleId(null)
    setSampleHint(null)
    setResult(null)
    setUploadError('')
    setApiError('')
  }

  const handleAnalyze = async () => {
    if (!imageMeta) return
    setIsAnalyzing(true)
    setApiError('')
    setResult(null)

    try {
      if (!useDemoMode && !selectedFile) {
        throw new Error('Could not prepare the image file for upload.')
      }

      const prediction = await analyzeXRay({
        file: selectedFile,
        fileName: imageMeta.name,
        sampleHint,
        apiUrl,
        useDemoMode,
      })

      setResult(prediction)
      setHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          imageMeta,
          result: prediction,
          activeSampleId,
          sampleHint,
        },
        ...prev,
      ].slice(0, 6))
    } catch (err) {
      setApiError(
        err?.message || 'Could not complete prediction. Please check your backend server and CORS settings.'
      )
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSelectHistoryItem = (item) => {
    setImageMeta(item.imageMeta)
    setResult(item.result)
    setActiveSampleId(item.activeSampleId)
    setSampleHint(item.sampleHint)
    setUploadError('')
    setApiError('')
  }

  const handleClearHistory = () => {
    const activeUrl = imageMeta?.previewUrl
    objectUrlsRef.current.forEach((url) => {
      if (url !== activeUrl) {
        URL.revokeObjectURL(url)
        objectUrlsRef.current.delete(url)
      }
    })
    setHistory([])
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        useDemoMode={useDemoMode}
        apiUrl={apiUrl}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {/* Compact Page Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pneumonia Detection from Chest X-Ray
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
            Upload a frontal chest radiograph to classify Normal vs. Pneumonia
            using your machine learning model.
          </p>
        </div>

        {/* Main Workspace Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
            <UploadPanel
              imageMeta={imageMeta}
              activeSampleId={activeSampleId}
              isAnalyzing={isAnalyzing}
              onSelectFile={handleSelectFile}
              onSelectSample={handleSelectSample}
              onClear={handleClear}
              onAnalyze={handleAnalyze}
              uploadError={uploadError}
              onUploadError={setUploadError}
            />

            <div className="border-t border-slate-100 pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-10">
              <ResultPanel
                imageMeta={imageMeta}
                result={result}
                isAnalyzing={isAnalyzing}
                apiError={apiError}
                onReset={handleClear}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            </div>
          </div>
        </div>

        {/* Recent Scans (hidden until first scan) */}
        <HistoryStrip
          items={history}
          onSelectItem={handleSelectHistoryItem}
          onClearHistory={handleClearHistory}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white py-5">
        <p className="mx-auto max-w-5xl px-4 text-center text-xs text-slate-500 sm:px-6">
          For educational and research demonstration only. Not intended for
          clinical diagnosis or medical decision-making.
        </p>
      </footer>

      <ApiSettingsModal
        isOpen={settingsOpen}
        apiUrl={apiUrl}
        useDemoMode={useDemoMode}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </div>
  )
}
