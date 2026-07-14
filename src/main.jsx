import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { validateEnv } from './config/env'

const envCheck = validateEnv()
if (import.meta.env.DEV && envCheck.warnings.length) {
  console.info('[env] warnings:', envCheck.warnings)
}
if (!envCheck.ok) {
  console.warn('[env] missing required:', envCheck.missing)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
