import { useEffect, useState } from 'react'
import AppShell from './components/layout/AppShell'
import IntroSplash from './components/layout/IntroSplash'
import { useCallSheet } from './hooks/useCallSheetStore'
import { useHashRoute } from './hooks/useHashRoute'
import { useToast } from './hooks/useToast'
import CallSheetPage from './pages/CallSheetPage'
import CastPage from './pages/CastPage'
import OverviewPage from './pages/OverviewPage'
import ScenesPage from './pages/ScenesPage'
import ShootDetailsPage from './pages/ShootDetailsPage'
import SharedCallSheetPage from './pages/SharedCallSheetPage'

const PAGES = {
  overview: OverviewPage,
  details: ShootDetailsPage,
  scenes: ScenesPage,
  cast: CastPage,
  callsheet: CallSheetPage,
}

function shouldShowIntro(routeName) {
  if (routeName === 'shared') return false
  if (import.meta.env.MODE === 'test') return false
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false
  }
  return true
}

export default function App() {
  const route = useHashRoute()
  const { loadStatus } = useCallSheet()
  const { notify } = useToast()
  const [showIntro, setShowIntro] = useState(() => shouldShowIntro(route.name))

  useEffect(() => {
    if (loadStatus === 'recovered') {
      notify('Saved data couldn’t be read, so demo data was loaded. The old data is kept as a backup.', 'error')
    }
  }, [loadStatus, notify])

  if (route.name === 'shared') return <SharedCallSheetPage payload={route.payload} />

  const Page = PAGES[route.name]
  return (
    <>
      <AppShell route={route.name}>
        <Page />
      </AppShell>
      {showIntro && <IntroSplash onComplete={() => setShowIntro(false)} />}
    </>
  )
}
