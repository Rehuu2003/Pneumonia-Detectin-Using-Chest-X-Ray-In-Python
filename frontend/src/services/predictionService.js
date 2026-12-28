/**
 * Sample chest X-rays bundled from the repository's `images/` directory.
 */
export const SAMPLE_XRAYS = [
  {
    id: 'normal-1',
    name: 'IM-0025-0001.jpeg',
    label: 'Normal Sample 1',
    src: '/samples/normal-1.jpeg',
    hint: 'normal',
  },
  {
    id: 'normal-2',
    name: 'IM-0069-0001.jpeg',
    label: 'Normal Sample 2',
    src: '/samples/normal-2.jpeg',
    hint: 'normal',
  },
  {
    id: 'pneumonia-1',
    name: 'person14_virus_44.jpeg',
    label: 'Pneumonia (Viral)',
    src: '/samples/pneumonia-1.jpeg',
    hint: 'pneumonia',
  },
  {
    id: 'pneumonia-2',
    name: 'person78_bacteria_381.jpeg',
    label: 'Pneumonia (Bacterial)',
    src: '/samples/pneumonia-2.jpeg',
    hint: 'pneumonia',
  },
]

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/**
 * Normalizes confidence/probability values to percentages in [0, 100].
 */
function toPercent(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return null
  const normalized = value <= 1 ? value * 100 : value
  return Math.round(clamp(normalized, 0, 100) * 10) / 10
}

/**
 * Parses common FastAPI / Flask JSON response shapes into a single structure.
 * Supported examples:
 * - { prediction: "PNEUMONIA", confidence: 0.94 }
 * - { label: "Normal", probabilities: { normal: 0.96, pneumonia: 0.04 } }
 * - { class: 1, score: 91.5 }
 */
function normalizeApiResponse(data, latencyMs) {
  const rawLabel = String(
    data.prediction ?? data.label ?? data.class ?? data.result ?? ''
  ).toLowerCase()

  const isPneumonia =
    rawLabel.includes('pneum') ||
    rawLabel.includes('neumon') ||
    rawLabel === '1' ||
    rawLabel === 'positive'

  const label = isPneumonia ? 'PNEUMONIA' : 'NORMAL'

  const probsObj = data.probabilities || data.probs || {}
  const normalFromObj = toPercent(probsObj.normal ?? probsObj.NORMAL ?? probsObj['0'])
  const pneumoniaFromObj = toPercent(
    probsObj.pneumonia ?? probsObj.PNEUMONIA ?? probsObj.neumonia ?? probsObj['1']
  )

  let normalProb = normalFromObj
  let pneumoniaProb = pneumoniaFromObj

  if (normalProb === null || pneumoniaProb === null) {
    const rawConf = toPercent(data.confidence ?? data.score ?? data.probability)
    const confidencePct = rawConf ?? 85
    if (isPneumonia) {
      pneumoniaProb = confidencePct
      normalProb = Math.round((100 - confidencePct) * 10) / 10
    } else {
      normalProb = confidencePct
      pneumoniaProb = Math.round((100 - confidencePct) * 10) / 10
    }
  }

  const confidence = isPneumonia ? pneumoniaProb : normalProb

  return {
    label,
    confidence,
    probabilities: {
      NORMAL: normalProb,
      PNEUMONIA: pneumoniaProb,
    },
    source: 'api',
    modelName: data.model || data.model_name || 'Connected ML Model',
    latencyMs,
    analyzedAt: new Date().toISOString(),
  }
}

/**
 * Deterministic demo prediction used only when no backend API is connected.
 * Keeps sample results consistent and clearly marks the output as simulated.
 */
function simulateDemoPrediction(fileName, sampleHint, latencyMs) {
  const lower = (fileName || '').toLowerCase()
  const detectedPneumonia =
    sampleHint === 'pneumonia' ||
    (!sampleHint &&
      (lower.includes('virus') ||
        lower.includes('bacteria') ||
        lower.includes('pneum') ||
        lower.includes('neumon')))

  // Simple deterministic hash so the same image produces a stable demo confidence
  let hash = 0
  for (let i = 0; i < lower.length; i += 1) {
    hash = (hash * 31 + lower.charCodeAt(i)) % 1000
  }

  const confidence = Math.round((86 + (hash % 120) / 10) * 10) / 10
  const other = Math.round((100 - confidence) * 10) / 10

  return {
    label: detectedPneumonia ? 'PNEUMONIA' : 'NORMAL',
    confidence,
    probabilities: detectedPneumonia
      ? { NORMAL: other, PNEUMONIA: confidence }
      : { NORMAL: confidence, PNEUMONIA: other },
    source: 'demo',
    modelName: 'Simulated Demo Mode',
    latencyMs,
    analyzedAt: new Date().toISOString(),
  }
}

/**
 * Runs X-ray analysis either against the configured ML backend API or in Demo Mode.
 */
export async function analyzeXRay({ file, fileName, sampleHint, apiUrl, useDemoMode }) {
  const start = performance.now()

  if (useDemoMode || !apiUrl?.trim()) {
    await new Promise((resolve) => setTimeout(resolve, 950))
    const latencyMs = Math.round(performance.now() - start)
    return simulateDemoPrediction(fileName, sampleHint, latencyMs)
  }

  const formData = new FormData()
  formData.append('file', file, fileName || 'chest-xray.jpeg')

  const response = await fetch(apiUrl.trim(), {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    let detail = ''
    try {
      const errBody = await response.json()
      detail = errBody.detail || errBody.error || errBody.message || ''
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(
      `API request failed (${response.status})${detail ? `: ${detail}` : ''}`
    )
  }

  const data = await response.json()
  const latencyMs = Math.round(performance.now() - start)
  return normalizeApiResponse(data, latencyMs)
}

/**
 * Formats byte count into a readable string.
 */
export function formatBytes(bytes) {
  if (!bytes || bytes < 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/**
 * Downloads a concise plain-text analysis report for the current scan.
 */
export function downloadReport({ imageMeta, result }) {
  const lines = [
    'PneumoScan — Chest X-Ray Analysis Report',
    '========================================',
    `Date:           ${new Date(result.analyzedAt).toLocaleString()}`,
    `File Name:      ${imageMeta?.name || 'Unknown'}`,
    `Dimensions:     ${imageMeta?.width ? `${imageMeta.width} × ${imageMeta.height} px` : '—'}`,
    `File Size:      ${formatBytes(imageMeta?.size)}`,
    '',
    'Prediction Result',
    '-----------------',
    `Classification: ${result.label === 'PNEUMONIA' ? 'PNEUMONIA DETECTED' : 'NORMAL'}`,
    `Confidence:     ${result.confidence.toFixed(1)}%`,
    `Normal Prob:    ${result.probabilities.NORMAL.toFixed(1)}%`,
    `Pneumonia Prob: ${result.probabilities.PNEUMONIA.toFixed(1)}%`,
    `Inference Mode: ${result.source === 'api' ? `Live API (${result.modelName})` : 'Demo Mode (Simulated)'}`,
    `Response Time:  ${result.latencyMs} ms`,
    '',
    'Disclaimer: For educational and research demonstration only.',
    'Not intended for clinical diagnosis or medical decision-making.',
  ]

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `pneumoscan-report-${Date.now()}.txt`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
