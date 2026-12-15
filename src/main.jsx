import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { CallSheetProvider } from './hooks/useCallSheetStore'
import { ToastProvider } from './hooks/useToast'
import './styles/index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ToastProvider>
      <CallSheetProvider>
        <App />
      </CallSheetProvider>
    </ToastProvider>
  </StrictMode>,
)
