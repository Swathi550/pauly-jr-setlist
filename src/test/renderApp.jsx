import { render } from '@testing-library/react'
import App from '../App'
import { CallSheetProvider } from '../hooks/useCallSheetStore'
import { ToastProvider } from '../hooks/useToast'

/** Renders the whole app at a given hash route, with the real providers and real localStorage (jsdom). */
export function renderApp(route = 'overview') {
  window.location.hash = route.startsWith('#') ? route : `#/${route}`
  return render(
    <ToastProvider>
      <CallSheetProvider>
        <App />
      </CallSheetProvider>
    </ToastProvider>,
  )
}
