import { useState } from 'react'
import { Plus, Users } from 'lucide-react'
import Button from '../components/common/Button'
import ConfirmDialog from '../components/common/ConfirmDialog'
import EmptyState from '../components/common/EmptyState'
import Modal from '../components/common/Modal'
import PageHeader from '../components/common/PageHeader'
import ScheduleRow from '../components/common/ScheduleRow'
import CastForm from '../components/cast/CastForm'
import { useCallSheet } from '../hooks/useCallSheetStore'
import { useToast } from '../hooks/useToast'

export default function CastPage() {
  const { sortedCast, addCast, updateCast, deleteCast } = useCallSheet()
  const { notify } = useToast()
  const [dialog, setDialog] = useState(null)
  const close = () => setDialog(null)

  const handleSubmit = (values) => {
    if (dialog.mode === 'edit') {
      updateCast(dialog.member.id, values)
      notify(`${values.actor} updated`)
    } else {
      addCast(values)
      notify(`${values.actor} added`)
    }
    close()
  }

  const handleDelete = () => {
    deleteCast(dialog.member.id)
    notify(`${dialog.member.actor} removed from the cast`)
    close()
  }

  const addButton = (
    <Button variant="primary" icon={Plus} onClick={() => setDialog({ mode: 'add' })} className="rounded-xl px-5 shadow-md">
      Add cast member
    </Button>
  )

  return (
    <div className="sidebar-safe-pl relative z-10 flex-1">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-10 sm:py-12 lg:pl-[24%] lg:pr-12">
        <PageHeader
          title="Cast"
          icon={Users}
          description="Individual call times, earliest first."
          actions={sortedCast.length > 0 ? addButton : null}
        />

        {sortedCast.length === 0 ? (
          <EmptyState
            title="No cast called yet"
            description="Add each actor with their character and call time. They’ll be listed on the call sheet earliest first."
            action={addButton}
          />
        ) : (
          <ul
            className="rounded-2xl border border-white/10 bg-[#12100C]/75 px-5 backdrop-blur-md sm:px-7"
            aria-label="Cast in call time order"
          >
            {sortedCast.map((member) => (
              <ScheduleRow
                key={member.id}
                time={member.callTime}
                title={member.actor}
                subtitle={member.character}
                editLabel={`Edit ${member.actor}`}
                deleteLabel={`Delete ${member.actor}`}
                onEdit={() => setDialog({ mode: 'edit', member })}
                onDelete={() => setDialog({ mode: 'delete', member })}
              />
            ))}
          </ul>
        )}
      </div>

      {(dialog?.mode === 'add' || dialog?.mode === 'edit') && (
        <Modal title={dialog.mode === 'edit' ? `Edit ${dialog.member.actor}` : 'Add cast member'} onClose={close}>
          <CastForm initialValues={dialog.member} editing={dialog.mode === 'edit'} onSubmit={handleSubmit} onCancel={close} />
        </Modal>
      )}
      {dialog?.mode === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.member.actor}?`}
          message="This removes them from the cast list and the call sheet. This can’t be undone."
          confirmLabel="Delete cast member"
          onConfirm={handleDelete}
          onCancel={close}
        />
      )}
    </div>
  )
}
