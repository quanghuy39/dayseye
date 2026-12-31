// Trang đăng nhập bằng email và mật khẩu.
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import AuthLayout from '../components/AuthLayout.jsx'
import { DELETED_NOTICE_KEY } from '../components/DeleteAccountCard.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import TextField from '../components/TextField.jsx'
import { getAuthErrorMessage } from '../lib/authErrors.js'
import { clearPendingLoginPassword, setPendingLoginPassword } from '../lib/keyStore.js'
import { supabase } from '../lib/supabase.js'

function consumeDeletedNotice() {
  try {
    if (sessionStorage.getItem(DELETED_NOTICE_KEY) !== '1') return false
    sessionStorage.removeItem(DELETED_NOTICE_KEY)
    return true
  } catch {
    return false
  }
}

export default function LoginPage() {
  const location = useLocation()
  const [deletedNotice] = useState(() => consumeDeletedNotice())
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault() // không để trình duyệt tải lại trang
    if (!email.trim() || !password) {
      setError('Hãy nhập email và mật khẩu.')
      return
    }

    setError('')
    setSending(true)
    const cleanEmail = email.trim()
    setPendingLoginPassword(cleanEmail, password)
    const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password })
    // Thành công thì GuestOnly tự chuyển sang trang định mở.
    if (error) {
      clearPendingLoginPassword()
      setError(getAuthErrorMessage(error))
    }
    setSending(false)
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4.5">
        {deletedNotice && (
          <p role="status" className="rounded-[20px] bg-(--soft-highlight) px-4.5 py-3.5 text-sm font-medium">
            Tài khoản của bạn đã được xóa vĩnh viễn. Cảm ơn bạn đã đồng hành cùng khu vườn.
          </p>
        )}
        <h1 className="mb-1.5 text-[30px] leading-[1.3] font-semibold">Đăng nhập</h1>
        <TextField
          label="Email"
          type="email"
          name="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          label="Mật khẩu"
          type="password"
          name="password"
          autoComplete="current-password"
          invalid={Boolean(error)}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error && (
          <p role="alert" className="text-sm font-medium text-error">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className="mt-1.5 h-12 press-main rounded-full bg-brand font-semibold text-on-brand disabled:opacity-60"
        >
          {sending ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
        {sending && (
          <div className="rounded-[22px] bg-card px-4 py-3.5">
            <GardenLoader compact message="Đang mở cửa vào khu vườn…" />
          </div>
        )}
        <p className="text-center">
          Chưa có tài khoản?{' '}
          <Link to="/dang-ky" state={location.state} className="-my-3 inline-block py-3 font-semibold underline">
            Đăng ký
          </Link>
        </p>
        <p className="text-center text-sm text-ink-soft">Quên mật khẩu? Liên hệ người quản lý web để được đặt lại.</p>
      </form>
    </AuthLayout>
  )
}
