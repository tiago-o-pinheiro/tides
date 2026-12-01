import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { ErrorBoundary } from './ui/error-boundary'
import { ErrorScreen } from './ui/error-screen'
import { env } from './core/env'
import './tokens.css'
import './type.css'
import './index.css'
import './layout.css'
import './tones.css'

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root not found')

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary>
      {env.isConfigured ? (
        <App />
      ) : (
        <ErrorScreen
          message="Admin isn't configured."
          detail="VITE_API_BASE_URL is missing from this build."
        />
      )}
    </ErrorBoundary>
  </StrictMode>,
)
