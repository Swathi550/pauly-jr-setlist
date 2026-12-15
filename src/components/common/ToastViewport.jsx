import { CheckCircle2, AlertCircle, X } from 'lucide-react'
import { useToast } from '../../hooks/useToast'

export default function ToastViewport() {
  const { toast, dismiss } = useToast()
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 print:hidden"
    >
      {toast && (
        <div
          key={toast.key}
          className="pointer-events-auto flex max-w-md items-center gap-3 rounded border border-ink bg-ink py-3 pl-4 pr-2 text-sm text-paper"
        >
          {toast.tone === 'error' ? (
            <AlertCircle aria-hidden="true" size={16} className="shrink-0 text-[#e6a090]" />
          ) : (
            <CheckCircle2 aria-hidden="true" size={16} className="shrink-0 text-[#FFD50D]" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={dismiss}
            className="flex h-8 w-8 items-center justify-center rounded text-paper/60 hover:text-paper"
          >
            <X aria-hidden="true" size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
