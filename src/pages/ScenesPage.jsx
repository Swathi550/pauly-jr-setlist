import { useState } from 'react'
import { Film, Plus, Sparkles } from 'lucide-react'
import Button from '../components/common/Button'
import ConfirmDialog from '../components/common/ConfirmDialog'
import EmptyState from '../components/common/EmptyState'
import Modal from '../components/common/Modal'
import PageHeader from '../components/common/PageHeader'
import ScheduleRow from '../components/common/ScheduleRow'
import PasteScenesModal from '../components/scenes/PasteScenesModal'
import SceneForm from '../components/scenes/SceneForm'
import { useCallSheet } from '../hooks/useCallSheetStore'
import { useToast } from '../hooks/useToast'

export default function ScenesPage() {
  const { scenes, sortedScenes, addScene, addScenes, updateScene, deleteScene } = useCallSheet()
  const { notify } = useToast()
  const [dialog, setDialog] = useState(null)
  const close = () => setDialog(null)

  const handleSubmit = (values) => {
    if (dialog.mode === 'edit') {
      updateScene(dialog.scene.id, values)
      notify(`Scene ${values.number} updated`)
    } else {
      addScene(values)
      notify(`Scene ${values.number} added`)
    }
    close()
  }

  const handleImport = (items) => {
    addScenes(items)
    notify(items.length === 1 ? '1 scene imported' : `${items.length} scenes imported`)
    close()
  }

  const handleDelete = () => {
    deleteScene(dialog.scene.id)
    notify(`Scene ${dialog.scene.number} deleted`)
    close()
  }

  const actionButtons = (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" icon={Sparkles} onClick={() => setDialog({ mode: 'paste' })} className="rounded-xl px-4">
        Paste scene list
      </Button>
      <Button variant="primary" icon={Plus} onClick={() => setDialog({ mode: 'add' })} className="rounded-xl px-5 shadow-md">
        Add scene
      </Button>
    </div>
  )

  return (
    <div className="sidebar-safe-pl relative z-10 flex-1">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-10 sm:py-12 lg:pl-[24%] lg:pr-12">
        <PageHeader
          title="Scenes"
          icon={Film}
          description="Scheduled scenes, in shooting order. Changing a time re-sorts the list."
          actions={sortedScenes.length > 0 ? actionButtons : null}
        />

        {sortedScenes.length === 0 ? (
          <EmptyState
            title="No scenes scheduled"
            description="Add the scenes you plan to shoot and they’ll appear here and on the call sheet in time order."
            action={actionButtons}
          />
        ) : (
          <ul
            className="rounded-2xl border border-white/10 bg-[#12100C]/75 px-5 backdrop-blur-md sm:px-7"
            aria-label="Scenes in chronological order"
          >
            {sortedScenes.map((scene) => (
              <ScheduleRow
                key={scene.id}
                time={scene.time}
                title={`Scene ${scene.number}`}
                subtitle={scene.description}
                badges={[scene.setting, scene.dayNight].filter(Boolean)}
                editLabel={`Edit scene ${scene.number}`}
                deleteLabel={`Delete scene ${scene.number}`}
                onEdit={() => setDialog({ mode: 'edit', scene })}
                onDelete={() => setDialog({ mode: 'delete', scene })}
              />
            ))}
          </ul>
        )}
      </div>

      {(dialog?.mode === 'add' || dialog?.mode === 'edit') && (
        <Modal title={dialog.mode === 'edit' ? `Edit scene ${dialog.scene.number}` : 'Add scene'} onClose={close}>
          <SceneForm
            initialValues={dialog.scene}
            existingScenes={scenes}
            editingId={dialog.scene?.id ?? null}
            onSubmit={handleSubmit}
            onCancel={close}
          />
        </Modal>
      )}
      {dialog?.mode === 'paste' && (
        <PasteScenesModal existingScenes={scenes} onImport={handleImport} onClose={close} />
      )}
      {dialog?.mode === 'delete' && (
        <ConfirmDialog
          title={`Delete scene ${dialog.scene.number}?`}
          message="This removes the scene from the schedule and the call sheet. This can’t be undone."
          confirmLabel="Delete scene"
          onConfirm={handleDelete}
          onCancel={close}
        />
      )}
    </div>
  )
}
