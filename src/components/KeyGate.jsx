// Cổng kiểm tra chìa mã hóa: bọc ngoài mọi Provider đọc dữ liệu trong App.jsx.
// Có user mà chưa có chìa (hoặc chưa khóa xong bài cũ) thì chỉ hiện màn bật khóa / mở khóa / khóa bài cũ.
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { generateDataKeyBytes, generateRecoveryCode, normalizeRecoveryCode } from '../lib/crypto.js'
import { useKeys } from '../lib/KeyContext.jsx'
import AuthLayout from './AuthLayout.jsx'
import Button from './Button.jsx'
import KeyUnlockFlow from './KeyUnlockFlow.jsx'
import RecoveryCodeBox, { RECOVERY_LOSS_WARNING } from './RecoveryCodeBox.jsx'
import TextField from './TextField.jsx'

function SetupFlow() {
  const { user } = useAuth()
  const { setupHasPassword, verifySetupPassword, completeSetup } = useKeys()

  // Người mới đăng ký đã có sẵn mật khẩu trong RAM -> 2 bước (Cất mã -> Nhập lại mã).
  // Người cũ đang đăng nhập sẵn -> 3 bước (Nhập mật khẩu -> Cất mã -> Nhập lại mã).
  const isTwoStep = setupHasPassword
  const [step, setStep] = useState(isTwoStep ? 'code' : 'password')
  const [password, setPassword] = useState('')
  const [pwError, setPwError] = useState('')
  const [busy, setBusy] = useState(false)

  // Chìa và mã khôi phục tạo trong bộ nhớ, chỉ lưu lên user_keys sau khi nhập lại đúng mã.
  const [draftKey] = useState(() => ({
    ...generateDataKeyBytes(),
    recoveryCode: generateRecoveryCode(),
  }))
  const [confirmInput, setConfirmInput] = useState('')
  const [confirmError, setConfirmError] = useState('')

  async function handleCheckPassword(e) {
    e.preventDefault()
    if (!password) {
      setPwError('Hãy nhập mật khẩu đang dùng.')
      return
    }
    setPwError('')
    setBusy(true)
    const err = await verifySetupPassword(password)
    setBusy(false)
    if (err) {
      setPwError(err)
      return
    }
    setStep('code')
  }

  async function handleConfirmCode(e) {
    e.preventDefault()
    const clean = normalizeRecoveryCode(confirmInput)
    if (!clean) {
      setConfirmError('Hãy nhập mã khôi phục.')
      return
    }
    if (clean !== normalizeRecoveryCode(draftKey.recoveryCode)) {
      setConfirmError('Mã chưa đúng. Kiểm tra lại từng nhóm.')
      return
    }
    setConfirmError('')
    setBusy(true)
    try {
      await completeSetup(draftKey)
    } catch (err) {
      setConfirmError(err.message || 'Không lưu được khóa. Hãy thử lại.')
      setBusy(false)
    }
  }

  if (step === 'password') {
    return (
      <AuthLayout>
        <form onSubmit={handleCheckPassword} noValidate className="flex flex-col gap-4">
          <p className="text-sm font-semibold text-(--date)">Bước 1 trong 3</p>
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">
            Nhật ký của bạn sắp có khóa riêng
          </h1>
          <p className="text-ink-soft">
            Khóa xong, người quản lý web mở database cũng không đọc được nội dung bạn viết. Bài cũ, hoa và chuỗi ngày
            giữ nguyên.
          </p>
          <TextField
            label="Mật khẩu đang dùng"
            type="password"
            name="setupPassword"
            autoComplete="current-password"
            value={password}
            invalid={Boolean(pwError)}
            error={pwError}
            onChange={(e) => {
              setPassword(e.target.value)
              setPwError('')
            }}
          />
          <Button type="submit" kind="main" disabled={busy} className="w-full">
            {busy ? 'Đang kiểm tra…' : 'Tiếp tục'}
          </Button>
          {pwError ? (
            <p className="rounded-[18px] bg-card p-4 text-[14.5px]">
              <b>Quên mật khẩu?</b>
              <br />
              Liên hệ người quản lý web để được đặt lại. Các bài của bạn vẫn còn nguyên.
            </p>
          ) : (
            <p className="text-sm text-ink-soft">Quên mật khẩu? Liên hệ người quản lý web để được đặt lại.</p>
          )}
        </form>
      </AuthLayout>
    )
  }

  if (step === 'code') {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4">
          <p className="text-sm font-semibold text-(--date)">{isTwoStep ? 'Bước 1 trong 2' : 'Bước 2 trong 3'}</p>
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Cất mã khôi phục</h1>
          <p className="text-ink-soft">Dùng khi bạn quên mật khẩu. Web chỉ hiện mã này một lần.</p>
          <RecoveryCodeBox code={draftKey.recoveryCode} email={user?.email} />
          <p className="rounded-[18px] bg-card p-4 text-[14.5px]">{RECOVERY_LOSS_WARNING}</p>
          <Button kind="main" onClick={() => setStep('confirm')} className="w-full">
            Tôi đã cất mã
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <form onSubmit={handleConfirmCode} noValidate className="flex flex-col gap-4">
        <p className="text-sm font-semibold text-(--date)">{isTwoStep ? 'Bước 2 trong 2' : 'Bước 3 trong 3'}</p>
        <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Nhập lại mã từ chỗ bạn vừa cất</h1>
        <p className="text-ink-soft">Để chắc chắn bạn đã cất đúng. Dán vào cũng được.</p>
        <TextField
          label="Mã khôi phục"
          name="confirmCode"
          autoComplete="off"
          placeholder="XXXX-XXXX-XXXX-…"
          value={confirmInput}
          invalid={Boolean(confirmError)}
          error={confirmError}
          onChange={(e) => {
            setConfirmInput(e.target.value)
            setConfirmError('')
          }}
        />
        <Button type="submit" kind="main" disabled={busy} className="w-full">
          {busy ? 'Đang tạo khóa…' : 'Xác nhận'}
        </Button>
        <button
          type="button"
          onClick={() => {
            setConfirmError('')
            setStep('code')
          }}
          className="min-h-11 self-start font-semibold underline"
        >
          Xem lại mã
        </button>
      </form>
    </AuthLayout>
  )
}

function LockProgressFlow() {
  const { runLockOldData, finishLockScreen, setupHasPassword } = useKeys()
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [paused, setPaused] = useState(false)
  const [doneScreen, setDoneScreen] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const totalEverRef = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    let ignore = false
    setPaused(false)
    runLockOldData({
      signal: controller.signal,
      onProgress: (p) => {
        if (ignore) return
        if (p.total > totalEverRef.current) totalEverRef.current = p.total
        setProgress(p)
      },
    })
      .then((res) => {
        if (ignore || res?.aborted) return
        if (res?.done) {
          // Người mới đăng ký (chỉ có tên mặc định) vào thẳng trang chủ; người cũ hiện màn "Xong, nhật ký đã được khóa".
          if (setupHasPassword && (res.total ?? 0) <= 15) {
            finishLockScreen()
          } else {
            setDoneScreen(true)
          }
        }
      })
      .catch(() => {
        if (!ignore) setPaused(true)
      })
    return () => {
      ignore = true
      controller.abort()
    }
  }, [runLockOldData, finishLockScreen, setupHasPassword, attempt])

  if (doneScreen) {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4">
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Xong, nhật ký đã được khóa</h1>
          <p className="text-ink-soft">
            Từ giờ bạn dùng web như bình thường. Muốn xem lại phần khóa thì vào Tài khoản.
          </p>
          <Button kind="main" onClick={finishLockScreen} className="w-full">
            Vào nhật ký
          </Button>
        </div>
      </AuthLayout>
    )
  }

  const pct = progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0

  return (
    <AuthLayout>
      <div className="flex flex-col gap-4">
        <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">
          {paused ? 'Đang tạm dừng vì mất mạng' : 'Đang khóa các bài cũ'}
        </h1>
        <p className="text-ink-soft">
          {paused
            ? `${progress.done} mục đã khóa xong. Các mục còn lại vẫn nguyên như cũ, không mất chữ nào.`
            : 'Mỗi bài được mở thử và so lại từng chữ trước khi thay. Bạn có thể tắt web, lần sau web làm tiếp.'}
        </p>
        <div className="h-3.5 overflow-hidden rounded-full bg-selected">
          <div className="h-full rounded-full bg-brand transition-all duration-150" style={{ width: `${pct}%` }} />
        </div>
        <p aria-live="polite" className="font-semibold">
          Đã khóa {progress.done}/{progress.total}
        </p>
        {paused && (
          <Button kind="main" onClick={() => setAttempt((n) => n + 1)} className="w-full">
            Thử lại
          </Button>
        )}
      </div>
    </AuthLayout>
  )
}

export default function KeyGate({ children }) {
  const { user } = useAuth()
  const { status, loadError, retryLoad } = useKeys()

  // Chưa đăng nhập -> cho đi qua để hiện trang Đăng nhập / Đăng ký.
  if (!user) return children

  if (status === 'idle' || status === 'loading') {
    return <p className="p-6 text-ink-soft">Đang mở khóa nhật ký…</p>
  }

  if (status === 'error') {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4">
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Chưa tải được khóa nhật ký</h1>
          <p className="text-ink-soft">{loadError || 'Không kết nối được tới máy chủ.'}</p>
          <Button kind="main" onClick={retryLoad} className="w-full">
            Thử lại
          </Button>
        </div>
      </AuthLayout>
    )
  }

  if (status === 'setup') return <SetupFlow />
  if (status === 'unlock') return <KeyUnlockFlow />
  if (status === 'locking') return <LockProgressFlow />

  return children
}
