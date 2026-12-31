// Cổng kiểm tra chìa mã hóa: bọc ngoài mọi Provider đọc dữ liệu trong App.jsx.
// Có user mà chưa có chìa (hoặc chưa khóa xong bài cũ) thì chỉ hiện màn bật khóa / mở khóa / khóa bài cũ.
// Mọi màn đều có nút chữ "Đăng xuất" để người dùng không bao giờ bị kẹt.
import { useEffect, useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { generateDataKeyBytes, generateRecoveryCode, normalizeRecoveryCode } from '../lib/crypto.js'
import { removeAllDraftCopies } from '../lib/draftCopies.js'
import { useKeys } from '../lib/KeyContext.jsx'
import { removeAllCopies } from '../lib/localCopies.js'
import { listUnsaved } from '../lib/unsaved.js'
import AuthLayout from './AuthLayout.jsx'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import GardenLoader from './GardenLoader.jsx'
import { NewRecoveryCodeDialog } from './KeyDialogs.jsx'
import KeyUnlockFlow from './KeyUnlockFlow.jsx'
import RecoveryCodeBox, { RECOVERY_LOSS_WARNING } from './RecoveryCodeBox.jsx'
import TextField from './TextField.jsx'
import UnsavedList from './UnsavedList.jsx'

// Nút đăng xuất dùng trên mọi màn của KeyGate: không cần hộp hỏi mã, nhưng còn bản tạm chưa lưu thì vẫn cảnh báo.
export function KeyGateSignOut() {
  const { user, signingOut, signOut } = useAuth()
  const [asking, setAsking] = useState(false)
  const unsaved = asking && user ? listUnsaved(user.id) : []

  async function doSignOut() {
    const uid = user?.id
    const err = await signOut()
    if (!err && uid) {
      removeAllCopies(uid)
      removeAllDraftCopies(uid)
    }
    setAsking(false)
  }

  function handleClick() {
    if (user && listUnsaved(user.id).length > 0) {
      setAsking(true)
    } else {
      doSignOut()
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={signingOut}
        onClick={handleClick}
        className="min-h-11 self-start text-sm font-semibold text-ink-soft underline disabled:opacity-60"
      >
        {signingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
      </button>
      {asking && (
        <Dialog title="Còn chữ chưa lưu xong" onClose={() => setAsking(false)}>
          <p className="text-ink-soft">
            Các phần dưới đây mới chỉ giữ tạm trên máy này. Đăng xuất bây giờ thì phần chữ chưa lưu sẽ mất hẳn.
          </p>
          <UnsavedList items={unsaved} onOpen={() => setAsking(false)} />
          <DialogButtons>
            <Button onClick={doSignOut} disabled={signingOut}>
              {signingOut ? 'Đang đăng xuất…' : 'Vẫn đăng xuất'}
            </Button>
            <Button kind="main" onClick={() => setAsking(false)}>
              Ở lại
            </Button>
          </DialogButtons>
        </Dialog>
      )}
    </>
  )
}

function SetupFlow() {
  const { user } = useAuth()
  const { setupHasPassword, verifySetupPassword, completeSetup } = useKeys()

  // Nhớ cố định tổng số bước từ lúc mở màn hình để bước 1/3 không nhảy thành 1/2 sau khi nhập mật khẩu.
  const [totalSteps] = useState(() => (setupHasPassword ? 2 : 3))
  const [step, setStep] = useState(() => (setupHasPassword ? 'code' : 'password'))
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
          <KeyGateSignOut />
        </form>
      </AuthLayout>
    )
  }

  if (step === 'code') {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4">
          <p className="text-sm font-semibold text-(--date)">
            {totalSteps === 2 ? 'Bước 1 trong 2' : 'Bước 2 trong 3'}
          </p>
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Cất mã khôi phục</h1>
          <p className="text-ink-soft">Dùng khi bạn quên mật khẩu. Web chỉ hiện mã này một lần.</p>
          <RecoveryCodeBox code={draftKey.recoveryCode} email={user?.email} />
          <p className="rounded-[18px] bg-card p-4 text-[14.5px]">{RECOVERY_LOSS_WARNING}</p>
          <Button kind="main" onClick={() => setStep('confirm')} className="w-full">
            Tôi đã cất mã
          </Button>
          <KeyGateSignOut />
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <form onSubmit={handleConfirmCode} noValidate className="flex flex-col gap-4">
        <p className="text-sm font-semibold text-(--date)">
          {totalSteps === 2 ? 'Bước 2 trong 2' : 'Bước 3 trong 3'}
        </p>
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
        <KeyGateSignOut />
      </form>
    </AuthLayout>
  )
}

function OtherDeviceSetupFlow() {
  const { acknowledgeOtherDeviceSetup } = useKeys()
  const [creatingNew, setCreatingNew] = useState(false)

  return (
    <AuthLayout>
      <div className="flex flex-col gap-4">
        <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Bạn vừa bật khóa ở một máy khác</h1>
        <p className="rounded-[18px] bg-card p-4 text-[14.5px]">
          Bạn vừa bật khóa ở một máy khác. Mã vừa cất trên máy này không dùng được, hãy bỏ đi. Dùng mã trên máy kia,
          hoặc tạo mã mới ngay bây giờ.
        </p>
        <Button kind="main" onClick={acknowledgeOtherDeviceSetup} className="w-full">
          Tôi có mã trên máy kia
        </Button>
        <Button onClick={() => setCreatingNew(true)} className="w-full">
          Tạo mã mới
        </Button>
        <KeyGateSignOut />
      </div>
      {creatingNew && (
        <NewRecoveryCodeDialog
          onClose={() => setCreatingNew(false)}
          onDone={() => {
            setCreatingNew(false)
            acknowledgeOtherDeviceSetup()
          }}
        />
      )}
    </AuthLayout>
  )
}

function LockProgressFlow() {
  const { runLockOldData, finishLockScreen, isNewAccount } = useKeys()
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [pauseInfo, setPauseInfo] = useState(null) // { isNetwork, tableName }
  const [doneScreen, setDoneScreen] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let ignore = false
    setPauseInfo(null)
    runLockOldData({
      signal: controller.signal,
      onProgress: (p) => {
        if (!ignore) setProgress(p)
      },
    })
      .then((res) => {
        if (ignore || res?.aborted) return
        if (res?.done) {
          // Chỉ tài khoản mới đăng ký mới vào thẳng trang chủ; tài khoản cũ luôn thấy màn "Xong, nhật ký đã được khóa".
          if (isNewAccount) {
            finishLockScreen()
          } else {
            setDoneScreen(true)
          }
        }
      })
      .catch((err) => {
        if (!ignore) {
          setPauseInfo({
            isNetwork: Boolean(err?.isNetwork),
            tableName: err?.tableName || '',
          })
        }
      })
    return () => {
      ignore = true
      controller.abort()
    }
  }, [runLockOldData, finishLockScreen, isNewAccount, attempt])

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
          {pauseInfo
            ? pauseInfo.isNetwork
              ? 'Đang tạm dừng vì mất mạng'
              : 'Đang tạm dừng vì có lỗi'
            : 'Đang khóa các bài cũ'}
        </h1>
        <p className="text-ink-soft">
          {pauseInfo
            ? pauseInfo.isNetwork
              ? `${progress.done} mục đã khóa xong. Các mục còn lại vẫn nguyên như cũ, không mất chữ nào.`
              : `Có một mục chưa khóa được${pauseInfo.tableName ? ` (bảng ${pauseInfo.tableName})` : ''}. Chữ của mục đó vẫn nguyên.`
            : 'Mỗi bài được mở thử và so lại từng chữ trước khi thay. Bạn có thể tắt web, lần sau web làm tiếp.'}
        </p>
        <div className="h-3.5 overflow-hidden rounded-full bg-selected">
          <div className="h-full rounded-full bg-brand transition-all duration-150" style={{ width: `${pct}%` }} />
        </div>
        <p aria-live="polite" className="font-semibold">
          Đã khóa {progress.done}/{progress.total}
        </p>
        {pauseInfo && (
          <Button kind="main" onClick={() => setAttempt((n) => n + 1)} className="w-full">
            Thử lại
          </Button>
        )}
        <KeyGateSignOut />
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
    return <GardenLoader variant="fullscreen" message="Đang mở khóa sổ nhật ký…" />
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
          <KeyGateSignOut />
        </div>
      </AuthLayout>
    )
  }

  if (status === 'setup') return <SetupFlow />
  if (status === 'other_device_setup') return <OtherDeviceSetupFlow />
  if (status === 'unlock') return <KeyUnlockFlow />
  if (status === 'locking') return <LockProgressFlow />

  return children
}
