// Ô viết chữ thường có nháp tự lưu và nút lưu, dùng chung cho câu trả lời và phản hồi thư.
//   slot       ô viết nào: { kind: 'answer', question_date } hoặc { kind: 'reply', letter_id }
//   saved      chữ đã lưu chính thức, chưa có thì là ''
//   save(content, known, force)  lưu chính thức. Trả về { other } khi trên Supabase đang có bản khác
//   onSaved(content, result)     gọi khi lưu xong
import { useState } from 'react'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { EMPTY_DRAFT } from '../lib/draftSaver.js'
import { useDraftSaver, useOpenDraft } from '../lib/useDraftSaver.js'
import Button from './Button.jsx'
import ChooseVersionDialog from './ChooseVersionDialog.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import DraftNotice, { getDraftStatus } from './DraftNotice.jsx'
import ErrorText from './ErrorText.jsx'
import LetterMoodPicker from './LetterMoodPicker.jsx'
import LoadError from './LoadError.jsx'

export default function TextForm({ slot, saved, savedMoodId = null, withMood = false, onSaved, savedNote = '', ...props }) {
  const { page, reopen } = useOpenDraft(slot, { ...EMPTY_DRAFT, content: saved, mood_id: withMood ? (savedMoodId ?? null) : null })
  const [justSaved, setJustSaved] = useState(false)

  if (page.kind === 'loading') return <p className="text-ink-soft">Đang mở…</p>
  if (page.kind === 'error') return <LoadError message={page.message} onRetry={reopen} />
  return (
    <Editor
      key={page.key}
      slot={slot}
      start={page.start}
      saved={saved}
      savedMoodId={withMood ? (savedMoodId ?? null) : null}
      withMood={withMood}
      savedNote={savedNote}
      justSaved={justSaved}
      onSaved={(content, result, moodId) => {
        setJustSaved(true)
        onSaved(content, result, moodId)
        reopen()
      }}
      onDiscarded={() => {
        setJustSaved(false)
        reopen()
      }}
      {...props}
    />
  )
}

function Editor({ slot, start, saved, savedMoodId, withMood, savedNote, save, justSaved, onSaved, onDiscarded, label, placeholder, saveLabel }) {
  const { saver, saveState, fields, change, applySaved } = useDraftSaver(slot, start)
  const [known, setKnown] = useState(() => (withMood ? { content: saved, mood_id: savedMoodId ?? null } : saved)) // bản đã lưu lúc mở ô này
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [other, setOther] = useState(null) // { content, mood_id } bản khác đang có trên Supabase
  const [discarding, setDiscarding] = useState(false)

  const isBlank = !fields.content.trim()
  const hasDraft = saver.hasDraft()

  async function handleSave(force) {
    setMessage('')
    setOther(null)
    if (isBlank) {
      setMessage('Hãy viết vài chữ trước khi lưu.')
      return
    }
    setBusy(true)
    try {
      // Lưu nháp xong rồi mới lưu chính thức. Nhờ vậy không còn lần tự lưu nào chạy dở để tạo lại nháp.
      // Không lưu được thì dải thông báo đã nói lý do.
      if (await saver.saveNow()) {
        const current = saver.getFields()
        const result = await save(current.content, known, force, withMood ? (current.mood_id ?? null) : null)
        if (result.other !== undefined) {
          setOther({ content: result.other, mood_id: result.otherMoodId ?? null })
        } else {
          await saver.complete()
          setKnown(withMood ? { content: current.content, mood_id: current.mood_id ?? null } : current.content)
          onSaved(current.content, result, withMood ? (current.mood_id ?? null) : null)
        }
      }
    } catch (error) {
      setMessage(`${getDbErrorMessage(error)} Chữ bạn viết vẫn còn nguyên.`)
    }
    setBusy(false)
  }

  // Bỏ chữ trên máy này, dùng bản đang có trên Supabase.
  async function handleUseOther() {
    const chosen = other
    setOther(null)
    await saver.complete()
    setKnown(withMood ? { content: chosen.content, mood_id: chosen.mood_id ?? null } : chosen.content)
    onSaved(chosen.content, { saved: true, isNew: false }, withMood ? (chosen.mood_id ?? null) : undefined)
  }

  let status = getDraftStatus(saveState)
  if (saveState.kind === 'idle') {
    status = hasDraft ? 'Đang có nháp chưa lưu' : justSaved ? (savedNote ? `Đã lưu · ${savedNote}` : 'Đã lưu') : ''
  }
  if (isBlank && hasDraft) status = 'Ô đang trống. Nháp cũ vẫn được giữ, muốn bỏ thì bấm nút bỏ.'

  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <label htmlFor={`o-viet-${slot.kind}`} className="text-sm font-semibold">
        {label}
      </label>
      <DraftNotice
        state={saveState}
        saver={saver}
        showMood={withMood}
        onUseSaved={applySaved}
        onDiscard={() => {
          saver.close()
          onDiscarded()
        }}
      />
      <textarea
        id={`o-viet-${slot.kind}`}
        value={fields.content}
        placeholder={placeholder}
        readOnly={busy}
        onChange={(event) => {
          setMessage('')
          change({ content: event.target.value })
        }}
        className="min-h-64 w-full flex-1 resize-none rounded-[18px] border border-line bg-(--answer-field) px-5 py-4.5 text-[17px] leading-[1.7] placeholder:text-ink-soft"
      />
      {withMood && (
        <LetterMoodPicker
          value={fields.mood_id ?? null}
          onChange={(moodId) => {
            setMessage('')
            change({ mood_id: moodId })
          }}
          disabled={busy}
          label="Cảm xúc lúc trả lời (không bắt buộc)"
        />
      )}
      <ErrorText>{message}</ErrorText>
      <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
        <p aria-live="polite" className="min-h-5 min-w-0 flex-1 text-sm text-ink-soft">
          {status}
        </p>
        <div className="flex flex-wrap justify-end gap-2.5">
          {hasDraft && (
            <Button onClick={() => setDiscarding(true)} disabled={busy}>
              {saved ? 'Bỏ phần sửa' : 'Bỏ nháp'}
            </Button>
          )}
          <Button kind="main" onClick={() => handleSave(false)} disabled={busy} className="flex-1 whitespace-nowrap">
            {busy ? 'Đang lưu…' : saveLabel}
          </Button>
        </div>
      </div>

      {discarding && (
        <ConfirmDialog
          title={saved ? 'Bỏ phần đang sửa?' : 'Bỏ bản nháp này?'}
          confirmLabel={saved ? 'Bỏ phần sửa' : 'Bỏ nháp'}
          onConfirm={async () => {
            const error = await saver.discard()
            if (error) return error
            onDiscarded()
          }}
          onClose={() => setDiscarding(false)}
        >
          {saved ? 'Bản đã lưu vẫn còn nguyên. ' : ''}Phần chữ chưa lưu sẽ mất hẳn, không khôi phục được.
        </ConfirmDialog>
      )}
      {other !== null && (
        <ChooseVersionDialog
          title="Ở nơi khác đã lưu một bản khác"
          mine={fields}
          saved={{ title: '', content: other.content, mood_id: other.mood_id }}
          showMood={withMood}
          onKeepMine={() => handleSave(true)}
          onUseSaved={handleUseOther}
          onClose={() => setOther(null)}
        />
      )}
    </div>
  )
}
