// Màn mở khóa khi máy chưa có chìa (bật khóa ở máy khác hoặc vừa đặt lại mật khẩu)
// và luồng "Tôi không mở được" -> "Thử thêm hai cách này" -> "Bắt đầu nhật ký mới".
import { useEffect, useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { generateRecoveryCode, normalizeRecoveryCode } from '../lib/crypto.js'
import { useKeys } from '../lib/KeyContext.jsx'
import { supabase } from '../lib/supabase.js'
import AuthLayout from './AuthLayout.jsx'
import Button from './Button.jsx'
import { KeyGateSignOut } from './KeyGate.jsx'
import RecoveryCodeBox, { RECOVERY_LOSS_WARNING } from './RecoveryCodeBox.jsx'
import TextField from './TextField.jsx'

export default function KeyUnlockFlow() {
  const { user } = useAuth()
  const { unlockReason, unlockWithSecret, verifySetupPassword, startFreshJournal } = useKeys()

  // mode: 'pw' | 'code' | 'cant_open' | 'reset' | 'lost' | 'fresh' | 'fresh_code' | 'fresh_confirm'
  const [mode, setMode] = useState(unlockReason === 'password_reset' ? 'reset' : 'pw')
  const [password, setPassword] = useState('')
  const [currentPw, setCurrentPw] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [oldCount, setOldCount] = useState(null)
  const [freshCode] = useState(() => generateRecoveryCode())
  const [freshConfirm, setFreshConfirm] = useState('')

  // Đếm số bài, thư và lời nhắc cũ để hiện số thật ở màn "Bắt đầu nhật ký mới?".
  useEffect(() => {
    if (mode !== 'fresh' || !user) return
    let ignore = false
    Promise.all([
      supabase.from('entries').select('id', { count: 'exact', head: true }).eq('user_id', user.id).is('deleted_at', null),
      supabase.from('letters').select('id', { count: 'exact', head: true }).eq('user_id', user.id).is('deleted_at', null),
      supabase.from('notes').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    ]).then(([e, l, n]) => {
      if (!ignore) setOldCount((e.count ?? 0) + (l.count ?? 0) + (n.count ?? 0))
    })
    return () => {
      ignore = true
    }
  }, [mode, user])

  async function handleUnlockPassword(e) {
    e.preventDefault()
    if (!password) {
      setError('Hãy nhập mật khẩu.')
      return
    }
    setError('')
    setBusy(true)
    try {
      const ok = await unlockWithSecret({ password })
      if (!ok) setError('Mật khẩu chưa đúng.')
    } catch (err) {
      setError(err.message || 'Không mở khóa được.')
    } finally {
      setBusy(false)
    }
  }

  async function handleUnlockCode(e) {
    e.preventDefault()
    if (!normalizeRecoveryCode(code)) {
      setError('Hãy nhập mã khôi phục.')
      return
    }
    setError('')
    setBusy(true)
    try {
      const ok = await unlockWithSecret({ recoveryCode: code })
      if (!ok) setError('Mã chưa đúng. Kiểm tra lại từng nhóm.')
    } catch (err) {
      setError(err.message || 'Không mở khóa được.')
    } finally {
      setBusy(false)
    }
  }

  // Khi người dùng tải lại trang sau khi đặt lại mật khẩu và chọn "Tôi không mở được":
  // xác nhận mật khẩu đang đăng nhập với Supabase trước khi sang màn có mật khẩu cũ / mã / "Tôi không còn cả hai".
  async function handleConfirmCurrentPw(e) {
    e.preventDefault()
    if (!currentPw) {
      setError('Hãy nhập mật khẩu đang đăng nhập.')
      return
    }
    setError('')
    setBusy(true)
    const err = await verifySetupPassword(currentPw)
    setBusy(false)
    if (err) {
      setError(err)
      return
    }
    setPassword('')
    setCode('')
    setMode('reset')
  }

  async function handleUnlockReset(e) {
    e.preventDefault()
    const cleanCode = normalizeRecoveryCode(code)
    if (!password && !cleanCode) {
      setError('Hãy nhập mật khẩu cũ hoặc đúng mã khôi phục.')
      return
    }
    setError('')
    setBusy(true)
    try {
      const ok = await unlockWithSecret({ password: password || undefined, recoveryCode: cleanCode ? code : undefined })
      if (!ok) setError('Hãy nhập mật khẩu cũ hoặc đúng mã khôi phục.')
    } catch (err) {
      setError(err.message || 'Không mở khóa được.')
    } finally {
      setBusy(false)
    }
  }

  async function handleFreshConfirm(e) {
    e.preventDefault()
    const clean = normalizeRecoveryCode(freshConfirm)
    if (!clean) {
      setError('Hãy nhập mã khôi phục.')
      return
    }
    if (clean !== normalizeRecoveryCode(freshCode)) {
      setError('Mã chưa đúng. Kiểm tra lại từng nhóm.')
      return
    }
    setError('')
    setBusy(true)
    try {
      await startFreshJournal(freshCode)
    } catch (err) {
      setError(err.message || 'Không tạo được chìa mới. Hãy thử lại.')
      setBusy(false)
    }
  }

  if (mode === 'pw') {
    return (
      <AuthLayout>
        <form onSubmit={handleUnlockPassword} noValidate className="flex flex-col gap-4">
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Mở khóa nhật ký</h1>
          <p className="text-ink-soft">
            Bạn đã bật khóa ở một máy khác. Nhập mật khẩu để máy này đọc được, chỉ cần làm một lần.
          </p>
          <TextField
            label="Mật khẩu"
            type="password"
            name="unlockPassword"
            autoComplete="current-password"
            value={password}
            invalid={Boolean(error)}
            error={error}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
          />
          <Button type="submit" kind="main" disabled={busy} className="w-full">
            {busy ? 'Đang mở khóa…' : 'Mở khóa'}
          </Button>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setError('')
                setMode('code')
              }}
              className="min-h-11 font-semibold underline"
            >
              Dùng mã khôi phục
            </button>
            <button
              type="button"
              onClick={() => {
                setError('')
                setCurrentPw('')
                setMode('cant_open')
              }}
              className="min-h-11 font-semibold underline"
            >
              Tôi không mở được
            </button>
          </div>
          <KeyGateSignOut />
        </form>
      </AuthLayout>
    )
  }

  if (mode === 'code') {
    return (
      <AuthLayout>
        <form onSubmit={handleUnlockCode} noValidate className="flex flex-col gap-4">
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Mở khóa bằng mã khôi phục</h1>
          <TextField
            label="Mã khôi phục"
            name="unlockCode"
            autoComplete="off"
            placeholder="XXXX-XXXX-XXXX-…"
            value={code}
            invalid={Boolean(error)}
            error={error}
            onChange={(e) => {
              setCode(e.target.value)
              setError('')
            }}
          />
          <Button type="submit" kind="main" disabled={busy} className="w-full">
            {busy ? 'Đang mở khóa…' : 'Mở khóa'}
          </Button>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setError('')
                setMode('pw')
              }}
              className="min-h-11 font-semibold underline"
            >
              Dùng mật khẩu
            </button>
            <button
              type="button"
              onClick={() => {
                setError('')
                setCurrentPw('')
                setMode('cant_open')
              }}
              className="min-h-11 font-semibold underline"
            >
              Tôi không mở được
            </button>
          </div>
          <KeyGateSignOut />
        </form>
      </AuthLayout>
    )
  }

  if (mode === 'cant_open') {
    return (
      <AuthLayout>
        <form onSubmit={handleConfirmCurrentPw} noValidate className="flex flex-col gap-4">
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Xác nhận mật khẩu hiện tại</h1>
          <p className="text-ink-soft">
            Nhập mật khẩu bạn đang dùng để đăng nhập (hoặc mật khẩu tạm vừa được cấp) để tiếp tục mở khóa hoặc bắt đầu
            nhật ký mới.
          </p>
          <TextField
            label="Mật khẩu đang đăng nhập"
            type="password"
            name="currentLoginPassword"
            autoComplete="current-password"
            value={currentPw}
            invalid={Boolean(error)}
            error={error}
            onChange={(e) => {
              setCurrentPw(e.target.value)
              setError('')
            }}
          />
          <Button type="submit" kind="main" disabled={busy} className="w-full">
            {busy ? 'Đang kiểm tra…' : 'Tiếp tục'}
          </Button>
          <button
            type="button"
            onClick={() => {
              setError('')
              setMode('pw')
            }}
            className="min-h-11 self-start font-semibold underline"
          >
            Quay lại
          </button>
          <KeyGateSignOut />
        </form>
      </AuthLayout>
    )
  }

  if (mode === 'lost') {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4">
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Thử thêm hai cách này</h1>
          <p className="rounded-[18px] bg-card p-4 text-[14.5px]">
            <b>Tìm máy từng mở nhật ký.</b>
            <br />
            Điện thoại, iPad hay máy tính từng đăng nhập có thể còn chìa. Đăng nhập trên máy đó là đọc lại được.
          </p>
          <p className="rounded-[18px] bg-card p-4 text-[14.5px]">
            <b>Hỏi người bạn từng nhờ giữ mã.</b>
            <br />
            Xem cả thư viện ảnh và chỗ bạn hay cất giấy tờ.
          </p>
          <p className="text-ink-soft">
            Không còn cách nào thì nhật ký cũ không mở lại được, kể cả người quản lý web cũng không giúp được.
          </p>
          <Button kind="main" onClick={() => setMode('reset')} className="w-full">
            Quay lại nhập mã
          </Button>
          <button
            type="button"
            onClick={() => {
              setError('')
              setMode('fresh')
            }}
            className="min-h-11 self-start font-semibold underline"
          >
            Bắt đầu nhật ký mới
          </button>
          <KeyGateSignOut />
        </div>
      </AuthLayout>
    )
  }

  if (mode === 'fresh') {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4">
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Bắt đầu nhật ký mới?</h1>
          <p className="text-ink-soft">Bạn viết tiếp trên chính tài khoản này, với chìa và mã khôi phục mới.</p>
          <p className="rounded-[18px] bg-card p-4 text-[14.5px]">
            <b>Vẫn còn:</b> hoa, chuỗi ngày, hạt giống, con vật.
            <br />
            <b>Tạm không đọc được:</b> chữ trong {oldCount === null ? 'các' : oldCount} bài, thư và lời nhắc cũ. Web giữ
            nguyên ở dạng đã khóa. Sau này tìm thấy mã cũ thì mở lại được.
          </p>
          <Button kind="main" onClick={() => setMode('fresh_code')} className="w-full">
            Bắt đầu mới
          </Button>
          <Button onClick={() => setMode('lost')} className="w-full">
            Quay lại
          </Button>
          <KeyGateSignOut />
        </div>
      </AuthLayout>
    )
  }

  if (mode === 'fresh_code') {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4">
          <p className="text-sm font-semibold text-(--date)">Bước 1 trong 2</p>
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Cất mã khôi phục</h1>
          <p className="text-ink-soft">Dùng khi bạn quên mật khẩu. Web chỉ hiện mã này một lần.</p>
          <RecoveryCodeBox code={freshCode} email={user?.email} />
          <p className="rounded-[18px] bg-card p-4 text-[14.5px]">{RECOVERY_LOSS_WARNING}</p>
          <Button kind="main" onClick={() => setMode('fresh_confirm')} className="w-full">
            Tôi đã cất mã
          </Button>
          <KeyGateSignOut />
        </div>
      </AuthLayout>
    )
  }

  if (mode === 'fresh_confirm') {
    return (
      <AuthLayout>
        <form onSubmit={handleFreshConfirm} noValidate className="flex flex-col gap-4">
          <p className="text-sm font-semibold text-(--date)">Bước 2 trong 2</p>
          <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Nhập lại mã từ chỗ bạn vừa cất</h1>
          <p className="text-ink-soft">Để chắc chắn bạn đã cất đúng. Dán vào cũng được.</p>
          <TextField
            label="Mã khôi phục"
            name="freshConfirm"
            autoComplete="off"
            placeholder="XXXX-XXXX-XXXX-…"
            value={freshConfirm}
            invalid={Boolean(error)}
            error={error}
            onChange={(e) => {
              setFreshConfirm(e.target.value)
              setError('')
            }}
          />
          <Button type="submit" kind="main" disabled={busy} className="w-full">
            {busy ? 'Đang tạo chìa mới…' : 'Xác nhận'}
          </Button>
          <button
            type="button"
            onClick={() => {
              setError('')
              setMode('fresh_code')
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

  // mode === 'reset': quên mật khẩu, máy không còn chìa
  return (
    <AuthLayout>
      <form onSubmit={handleUnlockReset} noValidate className="flex flex-col gap-4">
        <h1 className="text-[27px] leading-[1.3] font-semibold text-balance">Mở khóa nhật ký</h1>
        <p className="text-ink-soft">
          Mật khẩu của bạn vừa được đặt lại và máy này chưa có chìa. Nhập một trong hai thứ dưới đây, chỉ cần làm một lần.
        </p>
        <TextField
          label="Mật khẩu cũ, trước khi đặt lại"
          type="password"
          name="oldPassword"
          autoComplete="off"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            setError('')
          }}
        />
        <p className="text-center text-sm text-ink-soft">hoặc</p>
        <TextField
          label="Mã khôi phục"
          name="resetCode"
          autoComplete="off"
          placeholder="XXXX-XXXX-XXXX-…"
          value={code}
          invalid={Boolean(error)}
          error={error}
          onChange={(e) => {
            setCode(e.target.value)
            setError('')
          }}
        />
        <Button type="submit" kind="main" disabled={busy} className="w-full">
          {busy ? 'Đang mở khóa…' : 'Mở khóa'}
        </Button>
        <button
          type="button"
          onClick={() => {
            setError('')
            setMode('lost')
          }}
          className="min-h-11 self-start font-semibold underline"
        >
          Tôi không còn cả hai
        </button>
        <KeyGateSignOut />
      </form>
    </AuthLayout>
  )
}
