import { useState } from 'react'
import { Printer, Share2 } from 'lucide-react'
import Button from '../components/common/Button'
import CallSheetDocument from '../components/callsheet/CallSheetDocument'
import ShareDialog from '../components/callsheet/ShareDialog'
import { useCallSheet } from '../hooks/useCallSheetStore'

export default function CallSheetPage() {
  const { shoot, scenes, cast, sortedScenes, sortedCast } = useCallSheet()
  const [sharing, setSharing] = useState(false)

  return (
    <div className="sidebar-safe-pl relative z-10 flex-1 print:p-0">
      <div className="mx-auto max-w-[920px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 print:max-w-none print:p-0">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <p className="text-sm text-[#D6D1C4]">Preview of the document your team will receive.</p>
          <div className="flex gap-3">
            <Button variant="dark" icon={Printer} onClick={() => window.print()}>
              Print
            </Button>
            <Button variant="primary" icon={Share2} onClick={() => setSharing(true)}>
              Share
            </Button>
          </div>
        </div>
        <CallSheetDocument shoot={shoot} scenes={sortedScenes} cast={sortedCast} />
      </div>
      {sharing && <ShareDialog state={{ shoot, scenes, cast }} onClose={() => setSharing(false)} />}
    </div>
  )
}
