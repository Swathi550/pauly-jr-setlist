import { useMemo, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import Button, { ButtonLink } from '../components/common/Button'
import ConfirmDialog from '../components/common/ConfirmDialog'
import EmptyState from '../components/common/EmptyState'
import CallSheetDocument from '../components/callsheet/CallSheetDocument'
import { Wordmark } from '../components/layout/AppShell'
import ToastViewport from '../components/common/ToastViewport'
import { useCallSheet } from '../hooks/useCallSheetStore'
import { useToast } from '../hooks/useToast'
import { sortCast, sortScenes } from '../utils/schedule'
import { decodeShareData } from '../utils/share'

/** Read-only view of a call sheet loaded from a share link. Never touches stored data unless the viewer chooses to import it. */
export default function SharedCallSheetPage({ payload }) {
  const { replaceAll } = useCallSheet()
  const { notify } = useToast()
  const [confirming, setConfirming] = useState(false)
  const shared = useMemo(() => decodeShareData(payload), [payload])

  const handleImport = () => {
    replaceAll(shared)
    setConfirming(false)
    notify('Call sheet saved to this browser')
    window.location.hash = '#/callsheet'
  }

  return (
    <div className="min-h-dvh bg-[#0E0D0A] print:bg-white">
      <header className="border-b border-white/10 bg-[#0B0A08] text-white print:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Wordmark />
          <a href="#/overview" className="rounded text-sm font-medium text-[#B8B2A2] hover:text-[#FFD50D]">
            Open my workspace
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12 print:max-w-none print:p-0">
        {shared ? (
          <>
            <div className="mx-auto mb-7 flex max-w-[880px] flex-wrap items-center justify-between gap-4 print:hidden">
              <p className="text-sm text-[#D6D1C4]">Shared call sheet. This is a snapshot, so it won’t update on its own.</p>
              <div className="flex gap-3">
                <Button variant="dark" icon={Printer} onClick={() => window.print()}>
                  Print
                </Button>
                <Button variant="primary" icon={Download} onClick={() => setConfirming(true)}>
                  Save to this browser
                </Button>
              </div>
            </div>
            <CallSheetDocument shoot={shared.shoot} scenes={sortScenes(shared.scenes)} cast={sortCast(shared.cast)} />
          </>
        ) : (
          <div className="rounded-xl bg-[#FAF6EA] p-6">
            <EmptyState
              title="This link can’t be opened"
              description="The call sheet data in the link is incomplete or damaged. Ask the sender to copy the link again."
              action={<ButtonLink href="#/overview">Go to my workspace</ButtonLink>}
            />
          </div>
        )}
      </main>
      {confirming && (
        <ConfirmDialog
          title="Replace your data?"
          message="Saving this call sheet replaces the shoot details, scenes and cast currently stored in this browser. This can’t be undone."
          confirmLabel="Replace and save"
          onConfirm={handleImport}
          onCancel={() => setConfirming(false)}
        />
      )}
      <ToastViewport />
    </div>
  )
}
