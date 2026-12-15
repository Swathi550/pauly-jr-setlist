import Button from './Button'
import Modal from './Modal'

export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel, tone = 'danger' }) {
  return (
    <Modal title={title} onClose={onCancel} size="sm">
      <p className="-mt-2 text-[15px] text-[#C8C0AE]">{message}</p>
      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
