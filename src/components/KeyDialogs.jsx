// Các hộp thoại dùng chung cho phần khóa nhật ký:
// Tạo mã mới, Kiểm tra mã, Nhắc kiểm tra mã 90 ngày, Mở lại các bài cũ bằng mã cũ.
import { useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { generateRecoveryCode, normalizeRecoveryCode } from '../lib/crypto.js'
import { useKeys } from '../lib/KeyContext.jsx'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'
import RecoveryCodeBox from './RecoveryCodeBox.jsx'
import TextField from './TextField.jsx'

// Hộp thoại tạo mã khôi phục mới: chỉ thay mã cũ sau khi nhập lại đúng mã mới.
// Nếu mất mạng khi lưu: tự kiểm tra lại trên server; không rõ kết quả thì dặn giữ CẢ mã cũ và mã mới + nút "Kiểm tra lại".
export function NewRecoveryCodeDialog({ onClose, onDone }) {
  const { user } = useAuth()
  const { rotateRecoveryCode, recheckRotatedCode } = useKeys()
  const [newCode] = useState(() => generateRecoveryCode())
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [unknownNotice, setUnknownNotice] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const clean = normalizeRecoveryCode(input)
    if (!clean) {
      setError('Hãy nhập mã khôi phục.')
      return
    }
    if (clean !== normalizeRecoveryCode(newCode)) {
      setError('Mã chưa đúng. Kiểm tra lại từng nhóm.')
      return
    }
    setError('')
    setUnknownNotice('')
    setSaving(true)
    try {
      const res = await rotateRecoveryCode(newCode)
      if (res?.status === 'unknown') {
        setUnknownNotice(res.message)
        return
      }
      onDone?.()
    } catch (err) {
      setError(err.message || 'Không lưu được mã mới. Hãy thử lại.')
    } finally {
      setSaving(false)
    }
  }

  async function handleRecheck() {
    setError('')
    setSaving(true)
    try {
      const res = await recheckRotatedCode(newCode)
      if (res.status === 'saved') {
        onDone?.()
      } else if (res.status === 'not_saved') {
        setUnknownNotice('')
        setError('Mã mới chưa được lưu, mã cũ vẫn đang dùng. Hãy bấm Xác nhận để thử lại.')
      } else {
        setUnknownNotice(res.message)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog title="Mã khôi phục mới" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        <RecoveryCodeBox code={newCode} email={user?.email} />
        <p className="text-sm text-ink-soft">Mã cũ hết dùng sau khi bạn nhập lại đúng mã mới.</p>
        {unknownNotice ? (
          <div role="alert" className="rounded-[18px] bg-(--soft-highlight) p-3.5 text-sm">
            {unknownNotice}
          </div>
        ) : (
          <TextField
            label="Nhập lại mã mới"
            name="newCode"
            autoComplete="off"
            placeholder="XXXX-XXXX-XXXX-…"
            value={input}
            invalid={Boolean(error)}
            error={error}
            onChange={(e) => {
              setInput(e.target.value)
              setError('')
            }}
          />
        )}
        <DialogButtons>
          <Button type="button" onClick={onClose} disabled={saving}>
            Hủy
          </Button>
          {unknownNotice ? (
            <Button type="button" kind="main" onClick={handleRecheck} disabled={saving}>
              {saving ? 'Đang kiểm tra…' : 'Kiểm tra lại'}
            </Button>
          ) : (
            <Button type="submit" kind="main" disabled={saving}>
              {saving ? 'Đang lưu…' : 'Xác nhận'}
            </Button>
          )}
        </DialogButtons>
      </form>
    </Dialog>
  )
}

// Hộp thoại kiểm tra mã khôi phục (dùng ở trang Tài khoản).
// Chỉ gọi onVerified khi kiểm tra đúng mã; bấm Đóng không được đánh dấu "Vừa kiểm tra xong".
export function CheckRecoveryCodeDialog({ onClose, onVerified }) {
  const { verifyRecoveryCode } = useKeys()
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const [ok, setOk] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!normalizeRecoveryCode(input)) {
      setError('Hãy nhập mã khôi phục.')
      return
    }
    setError('')
    setChecking(true)
    try {
      const valid = await verifyRecoveryCode(input)
      if (valid) {
        setOk(true)
        onVerified?.()
      } else {
        setError('Mã chưa đúng. Kiểm tra lại từng nhóm.')
      }
    } finally {
      setChecking(false)
    }
  }

  if (ok) {
    return (
      <Dialog title="Mã đúng" onClose={onClose}>
        <p className="text-ink-soft">Mã bạn đang giữ vẫn mở được nhật ký.</p>
        <DialogButtons>
          <Button kind="main" onClick={onClose}>
            Xong
          </Button>
        </DialogButtons>
      </Dialog>
    )
  }

  return (
    <Dialog title="Kiểm tra mã khôi phục" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        <TextField
          label="Mã khôi phục"
          name="checkCode"
          autoComplete="off"
          placeholder="XXXX-XXXX-XXXX-…"
          value={input}
          invalid={Boolean(error)}
          error={error}
          onChange={(e) => {
            setInput(e.target.value)
            setError('')
          }}
        />
        <DialogButtons>
          <Button type="button" onClick={onClose} disabled={checking}>
            Đóng
          </Button>
          <Button type="submit" kind="main" disabled={checking}>
            {checking ? 'Đang kiểm tra…' : 'Kiểm tra'}
          </Button>
        </DialogButtons>
      </form>
    </Dialog>
  )
}

// Hộp thoại nhắc kiểm tra mã sau 90 ngày (hiện ở trang chủ).
export function RecoveryReminderDialog({ today, onClose }) {
  const { verifyRecoveryCode, snoozeRecoveryReminder } = useKeys()
  const [step, setStep] = useState('ask') // 'ask' | 'ok' | 'new'
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  function handleLater() {
    snoozeRecoveryReminder(today)
    onClose()
  }

  async function handleCheck(e) {
    e.preventDefault()
    if (!normalizeRecoveryCode(input)) {
      setError('Hãy nhập mã khôi phục.')
      return
    }
    setError('')
    setChecking(true)
    try {
      const valid = await verifyRecoveryCode(input)
      if (valid) setStep('ok')
      else setError('Mã chưa đúng. Kiểm tra lại từng nhóm.')
    } finally {
      setChecking(false)
    }
  }

  if (step === 'new') {
    return <NewRecoveryCodeDialog onClose={() => setStep('ask')} onDone={onClose} />
  }

  if (step === 'ok') {
    return (
      <Dialog title="Mã vẫn đúng" onClose={onClose}>
        <p className="text-ink-soft">Cất lại chỗ cũ nhé. 3 tháng nữa web sẽ nhắc lại.</p>
        <DialogButtons>
          <Button kind="main" onClick={onClose}>
            Xong
          </Button>
        </DialogButtons>
      </Dialog>
    )
  }

  return (
    <Dialog title="Mã khôi phục của bạn còn đó chứ?" onClose={handleLater}>
      <form onSubmit={handleCheck} noValidate className="flex flex-col gap-3.5">
        <p className="text-ink-soft">
          Đã 3 tháng từ lần kiểm tra trước. Tìm mã bạn đã cất và nhập vào đây để chắc chắn vẫn dùng được.
        </p>
        <TextField
          label="Mã khôi phục"
          name="remindCode"
          autoComplete="off"
          placeholder="XXXX-XXXX-XXXX-…"
          value={input}
          invalid={Boolean(error)}
          error={error}
          onChange={(e) => {
            setInput(e.target.value)
            setError('')
          }}
        />
        <DialogButtons>
          <Button type="button" onClick={handleLater} disabled={checking}>
            Để sau
          </Button>
          <Button type="button" onClick={() => setStep('new')} disabled={checking}>
            Tạo mã mới
          </Button>
          <Button type="submit" kind="main" disabled={checking}>
            {checking ? 'Đang kiểm tra…' : 'Kiểm tra'}
          </Button>
        </DialogButtons>
      </form>
    </Dialog>
  )
}

// Hộp thoại nhập mã khôi phục cũ để mở lại các bài đang khóa bằng chìa archived.
export function UnlockOldEntriesDialog({ onClose, onUnlocked }) {
  const { unlockArchivedWithOldCode } = useKeys()
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })

  async function handleSubmit(e) {
    e.preventDefault()
    if (!normalizeRecoveryCode(input)) {
      setError('Hãy nhập mã khôi phục.')
      return
    }
    setError('')
    setRunning(true)
    try {
      const res = await unlockArchivedWithOldCode(input, (p) => setProgress(p))
      if (!res.ok) {
        setError(res.message || 'Mã chưa đúng. Kiểm tra lại từng nhóm.')
        setRunning(false)
        return
      }
      onUnlocked?.(res.count)
      onClose()
    } catch (err) {
      setError(err.message || 'Mất mạng khi đang mở lại bài cũ. Bấm Mở lại để tiếp tục.')
      setRunning(false)
    }
  }

  const pct = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <Dialog title="Mở lại các bài cũ" onClose={running ? undefined : onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        <p className="text-ink-soft">
          Nhập mã khôi phục cũ. Mở được thì web khóa lại các bài này bằng chìa mới.
        </p>
        {!running ? (
          <TextField
            label="Mã khôi phục cũ"
            name="oldCode"
            autoComplete="off"
            placeholder="XXXX-XXXX-XXXX-…"
            value={input}
            invalid={Boolean(error)}
            error={error}
            onChange={(e) => {
              setInput(e.target.value)
              setError('')
            }}
          />
        ) : (
          <div className="flex flex-col gap-2">
            <div className="h-3.5 overflow-hidden rounded-full bg-selected">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p aria-live="polite" className="text-sm font-semibold">
              Đang mở lại {progress.done}/{progress.total}
            </p>
          </div>
        )}
        <ErrorText>{running ? '' : ''}</ErrorText>
        <DialogButtons>
          <Button type="button" onClick={onClose} disabled={running}>
            Hủy
          </Button>
          <Button type="submit" kind="main" disabled={running}>
            {running ? 'Đang mở lại…' : 'Mở lại'}
          </Button>
        </DialogButtons>
      </form>
    </Dialog>
  )
}
