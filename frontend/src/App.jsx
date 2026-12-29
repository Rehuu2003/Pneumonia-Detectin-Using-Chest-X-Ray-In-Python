import { useRef, useState } from 'react'
import { Activity, ArrowUpRight, CheckCircle2, CircleAlert, FileImage, HeartPulse, LoaderCircle, RotateCcw, ScanLine, ShieldCheck, UploadCloud } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function App() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const selectFile = (nextFile) => {
    if (!nextFile) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(nextFile.type)) {
      setError('Choose a JPEG, PNG, or WebP image.')
      return
    }
    if (nextFile.size > 10 * 1024 * 1024) {
      setError('The image must be smaller than 10 MB.')
      return
    }
    if (preview) URL.revokeObjectURL(preview)
    setFile(nextFile)
    setPreview(URL.createObjectURL(nextFile))
    setError('')
    setResult(null)
  }

  const analyze = async () => {
    if (!file) return
    setBusy(true)
    setError('')
    setResult(null)
    const body = new FormData()
    body.append('file', file)
    try {
      const response = await fetch(`${API_URL}/predict`, { method: 'POST', body })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Prediction request failed.')
      setResult(data)
    } catch (err) {
      setError(`${err.message} Make sure the backend is running and the model has been trained.`)
    } finally {
      setBusy(false)
    }
  }

  const clear = () => {
    if (preview) URL.revokeObjectURL(preview)
    setFile(null); setPreview(''); setResult(null); setError('')
  }

  const isPositive = result?.prediction === 'PNEUMONIA'

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark"><HeartPulse size={20} /></span><span>Clarity<span className="brand-light"> / Radiology</span></span></a><span className="top-status"><i /> Educational ML demo</span></header>
    <main id="top" className="page">
      <section className="intro"><div className="eyebrow"><Activity size={15} /> CHEST X-RAY CLASSIFICATION</div><h1>A clearer view<br /><em>starts here.</em></h1><p>Upload a chest X-ray to receive a machine-learning classification for normal or pneumonia patterns.</p><div className="method"><span><ShieldCheck size={16} /> HOG feature extraction</span><span><ArrowUpRight size={15} /> Support Vector Machine</span></div></section>
      <section className="workspace" aria-label="X-ray analysis">
        <div className="upload-card"><div className="card-heading"><div><span className="step">01</span><h2>Image input</h2></div><span className="subtle">JPEG · PNG · WebP</span></div>
          {!preview ? <button className="dropzone" type="button" onClick={() => inputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); selectFile(e.dataTransfer.files?.[0]) }}><UploadCloud size={30} strokeWidth={1.5} /><strong>Drop an X-ray image here</strong><span>or browse files from your device</span><span className="browse">Choose image</span></button> : <div className="image-preview"><img src={preview} alt="Selected chest X-ray" /><div className="preview-footer"><span><FileImage size={15} />{file?.name}</span><button type="button" onClick={clear}>Remove</button></div></div>}
          <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { selectFile(e.target.files?.[0]); e.target.value = '' }} />
          {error && <p className="error" role="alert"><CircleAlert size={16} />{error}</p>}
          <button className="analyze" type="button" disabled={!file || busy} onClick={analyze}>{busy ? <><LoaderCircle className="spin" size={18} /> Analyzing image</> : <><ScanLine size={18} /> Analyze X-ray</>}</button>
          <p className="privacy">Your image is processed locally by the project API and is not saved by the application.</p>
        </div>
        <div className="result-card"><div className="card-heading"><div><span className="step">02</span><h2>Classification</h2></div><span className="subtle">MODEL OUTPUT</span></div>
          {!result ? <div className="empty-result"><div className="empty-icon"><Activity size={22} /></div><strong>Your result will appear here</strong><p>Upload an image and run the classifier to view its prediction and class scores.</p></div> : <div className="result-content"><div className={`verdict ${isPositive ? 'positive' : 'negative'}`}><div className="verdict-icon">{isPositive ? <CircleAlert size={21} /> : <CheckCircle2 size={21} />}</div><div><span>MODEL CLASSIFICATION</span><h3>{isPositive ? 'Pneumonia pattern' : 'Normal pattern'}</h3></div></div><div className="score-title">Class scores <span>Probability estimate</span></div>{['NORMAL', 'PNEUMONIA'].map((label) => <div className="score" key={label}><div><span>{label === 'NORMAL' ? 'Normal' : 'Pneumonia'}</span><b>{(result.probabilities?.[label] * 100).toFixed(1)}%</b></div><div className="track"><span className={label.toLowerCase()} style={{ width: `${result.probabilities?.[label] * 100}%` }} /></div></div>)}<div className="model-note"><ShieldCheck size={16} /><span>{result.model || 'HOG + SVM'}<small>Traditional machine-learning classifier</small></span></div><button className="reset" type="button" onClick={clear}><RotateCcw size={15} /> Analyze another image</button></div>}
        </div>
      </section>
      <aside className="notice"><CircleAlert size={17} /><p><strong>Research and education only.</strong> This experimental classifier is trained on a very small image set and is not validated for clinical use. It must not be used to diagnose, treat, or make medical decisions.</p></aside>
    </main>
    <footer>Clarity Radiology <span>·</span> Chest X-ray classification project</footer>
  </div>
}
