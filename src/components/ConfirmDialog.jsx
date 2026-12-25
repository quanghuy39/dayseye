// Hộp hỏi lại trước khi xóa hoặc ẩn. onConfirm trả về câu báo lỗi, hoặc không trả về gì khi thành công.
import { useState } from 'react'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'

export default function ConfirmDialog({ title, confirmLabel, cancelLabel = 'Giữ lại', onConfirm, onClose, children }) {
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)

  async function handleConfirm() {
    setError('')
    setWorking(true)
    const message = await onConfirm()
    if (message) setError(message)
    setWorking(false)
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <div className="text-ink-soft">{children}</div>
      <ErrorText>{error}</ErrorText>
      <DialogButtons>
        <Button onClick={onClose}>{cancelLabel}</Button>
        <Button kind="danger" onClick={handleConfirm} disabled={working}>
          {confirmLabel}
        </Button>
      </DialogButtons>
    </Dialog>
  )
}
