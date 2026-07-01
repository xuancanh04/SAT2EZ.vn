const DESMOS_API_VERSION = 'v1.13'
const DESMOS_DEMO_API_KEY = 'dcb31709b452b1cf9dc26972add0fda6'

let loadPromise: Promise<void> | null = null

function getApiKey() {
  return import.meta.env.VITE_DESMOS_API_KEY || DESMOS_DEMO_API_KEY
}

export function loadDesmosScript(): Promise<void> {
  if (window.Desmos) return Promise.resolve()
  if (loadPromise) return loadPromise

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-desmos-api]')
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('Desmos load failed')))
      return
    }

    const script = document.createElement('script')
    script.dataset.desmosApi = 'true'
    script.src = `https://www.desmos.com/api/${DESMOS_API_VERSION}/calculator.js?apiKey=${getApiKey()}`
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      loadPromise = null
      reject(new Error('Không thể tải Desmos API'))
    }
    document.head.appendChild(script)
  })

  return loadPromise
}
