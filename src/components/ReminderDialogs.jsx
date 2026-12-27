// Các hộp thoại của trang Cây nhắc nhở (mục 2.29): đọc/viết/sửa lời nhắc, sửa loại,
// đọc/viết/sửa thành tựu, rổ bị khóa, và báo mở khóa Lời nhắc mỗi ngày.
import { useState } from 'react'
import { formatFullDay, toDay } from '../lib/dates.js'
import { MAX_NOTE_KINDS, NOTE_KIND_COLORS } from '../lib/remindersMath.js'
import Button from './Button.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { DateButton } from './DayPicker.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'
import { AppleArt } from './ReminderTree.jsx'

export function NoteReadDialog({ note, kind, onEdit, onDelete, onClose }) {
  const [confirming, setConfirming] = useState(false)
  if (confirming) {
    return (
      <ConfirmDialog
        title="Xóa lời nhắc này?"
        confirmLabel="Xóa"
        onConfirm={() => onDelete(note)}
        onClose={() => setConfirming(false)}
      >
        Lời nhắc sẽ xóa hẳn, không vào “Đã xóa gần đây”.
      </ConfirmDialog>
    )
  }
  return (
    <Dialog title={kind?.name ?? 'Lời nhắc'} onClose={onClose}>
      <div
        style={{ background: kind?.color ?? '#FFE09A' }}
        className="rounded-[4px_4px_28px_4px] px-5.5 py-6 text-[19px] leading-[1.45] font-semibold text-[#23211d] wrap-anywhere"
      >
        {note.content}
      </div>
      <p className="text-sm text-ink-soft">
        {kind?.name}, viết ngày {formatFullDay(toDay(new Date(note.created_at)))}
      </p>
      <DialogButtons>
        <Button onClick={() => setConfirming(true)}>Xóa</Button>
        <Button onClick={() => onEdit(note)}>Sửa</Button>
        <Button kind="main" autoFocus onClick={onClose}>
          Đóng
        </Button>
      </DialogButtons>
    </Dialog>
  )
}

export function NoteFormDialog({ initial, draft, kinds, onSave, onEditKinds, onClose }) {
  const [id] = useState(() => initial?.id ?? draft?.id ?? crypto.randomUUID())
  const [kindId, setKindId] = useState(() => {
    const preferred = draft?.kindId ?? initial?.kind_id ?? kinds[0]?.id ?? ''
    return kinds.some((k) => k.id === preferred) ? preferred : (kinds[0]?.id ?? '')
  })
  const [content, setContent] = useState(() => draft?.content ?? initial?.content ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    const trimmed = content.trim()
    if (!trimmed) {
      setError('Hãy viết vài chữ cho lời nhắc.')
      return
    }
    setBusy(true)
    setError('')
    const err = await onSave({ id, kind_id: kindId || kinds[0]?.id, content: trimmed, isNew: !initial })
    setBusy(false)
    if (err) setError(err)
  }

  return (
    <Dialog title={initial ? 'Sửa lời nhắc' : 'Lời nhắc mới'} onClose={onClose}>
      <div role="group" aria-label="Loại lời nhắc" className="flex flex-wrap gap-2">
        {kinds.map((k) => (
          <button
            key={k.id}
            type="button"
            aria-pressed={kindId === k.id}
            onClick={() => setKindId(k.id)}
            style={{ background: k.color }}
            className={`min-h-11 rounded-full px-4 text-sm font-semibold text-[#23211d] ${
              kindId === k.id ? 'ring-2 ring-ink' : ''
            }`}
          >
            {k.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onEditKinds({ id, kindId, content })}
          className="min-h-11 rounded-full border border-dashed border-ink-soft px-3.5 text-sm font-semibold"
        >
          Thêm hoặc sửa loại
        </button>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Lời nhắc</span>
        <textarea
          rows={3}
          maxLength={200}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Lời động viên, lời cảm ơn, điều cần nhớ…"
          className="w-full rounded-[16px] border border-line bg-field px-4 py-3 text-[16px] outline-none"
        />
      </label>
      <ErrorText>{error}</ErrorText>
      <DialogButtons>
        <Button onClick={onClose} disabled={busy}>
          Hủy
        </Button>
        <Button kind="main" onClick={handleSubmit} disabled={busy}>
          {busy ? 'Đang lưu…' : initial ? 'Lưu' : 'Treo lên cây'}
        </Button>
      </DialogButtons>
    </Dialog>
  )
}

export function KindsDialog({ kinds, onCreate, onUpdate, onDelete, onClose }) {
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')

  async function handleAdd() {
    if (kinds.length >= MAX_NOTE_KINDS) {
      setError(`Tối đa ${MAX_NOTE_KINDS} loại lời nhắc.`)
      return
    }
    setBusyId('new')
    setError('')
    const err = await onCreate({
      name: 'Loại mới',
      color: NOTE_KIND_COLORS[kinds.length % NOTE_KIND_COLORS.length],
      position: (kinds.at(-1)?.position ?? 0) + 1,
    })
    setBusyId('')
    if (err) setError(err)
  }

  return (
    <Dialog title="Các loại lời nhắc" onClose={onClose}>
      <p className="text-sm text-ink-soft">Đổi tên, đổi màu thì mọi lời nhắc loại đó đổi theo.</p>
      <div className="max-h-[48dvh] space-y-3 overflow-y-auto pr-1">
        {kinds.map((k) => (
          <div key={k.id} className="rounded-2xl border border-line p-3">
            <div className="flex items-center gap-2">
              <input
                aria-label="Tên loại"
                maxLength={20}
                defaultValue={k.name}
                onBlur={(e) => {
                  const next = e.target.value.trim()
                  if (next && next !== k.name) onUpdate(k.id, { name: next })
                }}
                className="min-w-0 flex-1 rounded-xl border border-line bg-field px-3 py-2 text-sm font-semibold"
              />
              {kinds.length > 1 && (
                <button
                  type="button"
                  disabled={busyId === k.id}
                  onClick={async () => {
                    setBusyId(k.id)
                    const err = await onDelete(k.id)
                    setBusyId('')
                    if (err) setError(err)
                  }}
                  className="min-h-11 px-2 text-sm font-semibold text-error underline"
                >
                  Xóa
                </button>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {NOTE_KIND_COLORS.map((color, idx) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Màu ${idx + 1}`}
                  aria-pressed={k.color.toUpperCase() === color}
                  onClick={() => onUpdate(k.id, { color })}
                  style={{ background: color }}
                  className={`size-8 rounded-full border border-line ${
                    k.color.toUpperCase() === color ? 'ring-2 ring-ink ring-offset-2' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <ErrorText>{error}</ErrorText>
      <DialogButtons>
        <Button onClick={handleAdd} disabled={busyId === 'new' || kinds.length >= MAX_NOTE_KINDS}>
          Thêm loại
        </Button>
        <Button kind="main" autoFocus onClick={onClose}>
          Xong
        </Button>
      </DialogButtons>
    </Dialog>
  )
}

export function AchievementReadDialog({ item, onEdit, onDelete, onClose }) {
  const [confirming, setConfirming] = useState(false)
  if (confirming) {
    return (
      <ConfirmDialog
        title="Xóa thành tựu này?"
        confirmLabel="Xóa"
        onConfirm={() => onDelete(item)}
        onClose={() => setConfirming(false)}
      >
        Thành tựu sẽ xóa hẳn, không vào “Đã xóa gần đây”.
      </ConfirmDialog>
    )
  }
  return (
    <Dialog title={item.title} onClose={onClose}>
      <div className="flex justify-center">
        <svg viewBox="-32 -10 64 74" className="w-24" aria-hidden="true">
          <path d="M0 0V15" stroke="#74443a" strokeWidth="4" strokeLinecap="round" />
          <path d="M1 4Q11 -9 24 -2Q14 11 1 4z" fill="#3f6826" />
          <AppleArt />
        </svg>
      </div>
      <p className="text-center text-sm font-semibold text-ink-soft">{formatFullDay(item.happened_on)}</p>
      {item.detail && <p className="whitespace-pre-wrap wrap-anywhere">{item.detail}</p>}
      <DialogButtons>
        <Button onClick={() => setConfirming(true)}>Xóa</Button>
        <Button onClick={() => onEdit(item)}>Sửa</Button>
        <Button kind="main" autoFocus onClick={onClose}>
          Đóng
        </Button>
      </DialogButtons>
    </Dialog>
  )
}

export function AchievementFormDialog({ initial, today, onSave, onClose }) {
  const [id] = useState(() => initial?.id ?? crypto.randomUUID())
  const [title, setTitle] = useState(initial?.title ?? '')
  const [day, setDay] = useState(initial?.happened_on ?? today)
  const [detail, setDetail] = useState(initial?.detail ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Hãy ghi điều bạn tự hào.')
      return
    }
    setBusy(true)
    setError('')
    const err = await onSave({ id, title: trimmed, happened_on: day, detail: detail.trim(), isNew: !initial })
    setBusy(false)
    if (err) setError(err)
  }

  return (
    <Dialog title={initial ? 'Sửa thành tựu' : 'Thành tựu mới'} onClose={onClose}>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Điều bạn tự hào</span>
        <input
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-[16px] border border-line bg-field px-4 py-3 text-[16px]"
        />
      </label>
      <div>
        <span className="mb-1 block text-sm font-semibold">Ngày</span>
        <DateButton
          text={formatFullDay(day)}
          dialog={{ title: 'Ngày đạt được', day, today, range: { min: '2000-01-01', max: today } }}
          onDay={(next) => setDay(next)}
          className="w-full rounded-[16px] border border-line bg-field px-4 py-3"
        />
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Kể thêm (không bắt buộc)</span>
        <textarea
          rows={3}
          maxLength={500}
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          className="w-full rounded-[16px] border border-line bg-field px-4 py-3 text-[16px]"
        />
      </label>
      <ErrorText>{error}</ErrorText>
      <DialogButtons>
        <Button onClick={onClose} disabled={busy}>
          Hủy
        </Button>
        <Button kind="main" onClick={handleSubmit} disabled={busy}>
          {busy ? 'Đang lưu…' : initial ? 'Lưu' : 'Bỏ vào rổ'}
        </Button>
      </DialogButtons>
    </Dialog>
  )
}
