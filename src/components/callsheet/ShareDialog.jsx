import { useMemo, useRef, useState } from 'react'
import { Check, Copy, Share2 } from 'lucide-react'
import Button from '../common/Button'
import Modal from '../common/Modal'
import { buildShareUrl } from '../../utils/share'
import { useToast } from '../../hooks/useToast'

async function copyText(text, inputEl) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall back below
  }
  try {
    inputEl?.select()
    return document.execCommand('copy')
  } catch {
    return false
  }
}

export default function ShareDialog({ state, onClose }) {
  const { notify } = useToast()
  const inputRef = useRef(null)
  const [copied, setCopied] = useState(false)
  const url = useMemo(
    () => buildShareUrl(state, { origin: window.location.origin, pathname: window.location.pathname }),
    [state],
  )
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const handleCopy = async () => {
    const ok = await copyText(url, inputRef.current)
    if (ok) {
      setCopied(true)
      notify('Link copied')
      setTimeout(() => setCopied(false), 2000)
    } else {
      inputRef.current?.select()
      notify('Couldn’t copy automatically. The link is selected, press Ctrl/Cmd+C.', 'error')
    }
  }

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title: `${state.shoot.productionName || 'Call sheet'} — call sheet`, url })
    } catch {
      // user dismissed the share sheet
    }
  }

  return (
    <Modal
      title="Share call sheet"
      description="Anyone with this link can view this call sheet in their browser. No account needed."
      onClose={onClose}
    >
      <label htmlFor="share-url" className="mb-1.5 block text-sm font-medium text-[#FAF6EA]">
        Link
      </label>
      <input
        id="share-url"
        ref={inputRef}
        readOnly
        value={url}
        onFocus={(e) => e.target.select()}
        className="input time truncate text-sm"
      />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button variant="primary" icon={copied ? Check : Copy} onClick={handleCopy}>
          {copied ? 'Copied' : 'Copy link'}
        </Button>
        {canNativeShare && (
          <Button icon={Share2} onClick={handleNativeShare}>
            Share…
          </Button>
        )}
      </div>
      <p className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#A8A08E]">
        The link contains a snapshot of the call sheet itself ({url.length.toLocaleString()} characters), so it works without a server.
        Later edits won’t appear for people who already have the link; copy a new link after you make changes.
      </p>
    </Modal>
  )
}
