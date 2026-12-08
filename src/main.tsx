import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'auralith-ui/styles.css'
import './index.css'
import App from './App.tsx'
import { enableRevealSupport } from './motion'

enableRevealSupport()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
