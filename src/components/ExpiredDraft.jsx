// Một nháp câu trả lời đã quá hạn: xem lại, chép chữ, chuyển thành bài nhật ký hoặc bỏ.
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatFullDay } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { convertToEntry, removeAnswerDraft } from '../lib/expiredDrafts.js'
import Button from './Button.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import CopyButton from './CopyButton.jsx'
import ErrorText from './ErrorText.jsx'

export default function ExpiredDraft({ draft, question, onDone }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)
  const [discarding, setDiscarding] = useState(false)

  async function handleConvert() {
    setError('')
    setWorking(true)
    try {
      navigate(`/nhat-ky/${await convertToEntry(user.id, draft, question)}/sua`)
    } catch (convertError) {
      setError(getDbErrorMessage(convertError))
      setWorking(false)
    }
  }

  async function handleDiscard() {
    try {
      await removeAnswerDraft(user.id, draft)
    } catch (discardError) {
      return getDbErrorMessage(discardError)
    }
    setDiscarding(false)
    onDone()
  }

  return (
    <article className="rounded-[20px] border border-line bg-card px-5 py-4">
      <p className="text-[13px] text-ink-soft">Nháp chưa lưu của ngày {formatFullDay(draft.day)}</p>
      <p className="font-semibold">{question?.text}</p>
      <p className="mt-2 max-h-60 overflow-y-auto whitespace-pre-wrap wrap-anywhere">{draft.text}</p>
      <ErrorText>{error}</ErrorText>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <Button kind="main" onClick={handleConvert} disabled={working || !question}>
          {working ? 'Đang chuyển…' : 'Chuyển thành bài nhật ký'}
        </Button>
        <CopyButton text={draft.text} />
        <Button onClick={() => setDiscarding(true)} disabled={working} className="text-error">
          Bỏ nháp
        </Button>
      </div>
      {discarding && (
        <ConfirmDialog
          title="Bỏ bản nháp này?"
          confirmLabel="Bỏ nháp"
          onConfirm={handleDiscard}
          onClose={() => setDiscarding(false)}
        >
          Phần chữ này sẽ mất hẳn, không khôi phục được.
        </ConfirmDialog>
      )}
    </article>
  )
}
