import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import Button from '../common/Button'
import Field from '../common/Field'
import Modal from '../common/Modal'
import { parseSceneList } from '../../utils/sceneParser'
import { describeSetting } from '../../utils/schedule'
import { formatTime } from '../../utils/time'

const PLACEHOLDER = `07:15 - Scene 7 - EXT - DAY - Crew rehearses the opening move.\n9:30 AM | Scene 12A | INT | NIGHT | Harbour master checks the manifest.`

export default function PasteScenesModal({ existingScenes, onImport, onClose }) {
  const [text, setText] = useState('')
  const parsed = useMemo(() => parseSceneList(text, existingScenes), [text, existingScenes])
  const validScenes = useMemo(() => parsed.filter((item) => item.valid).map((item) => item.scene), [parsed])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (validScenes.length === 0) return
    onImport(validScenes)
  }

  return (
    <Modal
      title="Paste scene list"
      description="Paste one scene per line with time, scene number, and description. We’ll extract INT/EXT and DAY/NIGHT tags automatically."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Plain-text scenes" hint="Example: 07:15 - Scene 7 - EXT - DAY - Crew rehearses the opening move.">
          {(a11y) => (
            <textarea
              {...a11y}
              rows={5}
              className="input text-sm"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={PLACEHOLDER}
            />
          )}
        </Field>

        {parsed.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B8B09C]">
              Preview ({validScenes.length} of {parsed.length} ready)
            </p>
            <ul className="max-h-48 space-y-2 overflow-y-auto pr-1">
              {parsed.map((item) => (
                <li
                  key={item.key}
                  className={`rounded-xl border px-3.5 py-2.5 text-sm ${
                    item.valid
                      ? 'border-white/15 bg-white/[0.04] text-[#FAF6EA]'
                      : 'border-[#E06C58]/40 bg-[#E06C58]/10 text-[#F2B5AA]'
                  }`}
                >
                  {item.valid ? (
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-[#FFD50D]" />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">
                          <span className="time text-[#FFD50D]">{formatTime(item.scene.time)}</span>
                          <span className="mx-2 text-white/30">·</span>
                          <span>Scene {item.scene.number}</span>
                          {describeSetting(item.scene) && (
                            <span className="ml-2 text-xs text-[#D6D1C4]">({describeSetting(item.scene)})</span>
                          )}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#B8B09C]">{item.scene.description}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2.5">
                      <AlertCircle aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-[#F28B76]" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium">{item.raw}</p>
                        <p className="mt-0.5 text-xs text-[#F28B76]">{item.error}</p>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={validScenes.length === 0}>
            {validScenes.length === 1 ? 'Import 1 scene' : `Import ${validScenes.length} scenes`}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
