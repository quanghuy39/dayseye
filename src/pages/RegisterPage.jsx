// Trang đăng ký. Khi web đã đủ người thì hiện thông báo thay cho ô nhập.
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import AuthLayout from '../components/AuthLayout.jsx'
import GardenLoader from '../components/GardenLoader.jsx'
import TextField from '../components/TextField.jsx'
import { getAuthErrorMessage, NETWORK_ERROR } from '../lib/authErrors.js'
import { clearPendingLoginPassword, setPendingLoginPassword } from '../lib/keyStore.js'
import { checkNewPassword } from '../lib/password.js'
import { supabase } from '../lib/supabase.js'

// Kiểm tra các ô, trả về lỗi theo tên ô. Không có lỗi thì trả về {}.
function validate({ name, email, password, confirm }) {
  const errors = checkNewPassword(password, confirm)
  if (!name) errors.name = 'Hãy nhập tên hiển thị.'
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Email chưa đúng, ví dụ: ten@gmail.com.'
  return errors
}

// Hỏi database còn chỗ không: true, false, hoặc null khi không hỏi được.
async function checkSignupOpen() {
  const { data } = await supabase.rpc('signup_open')
  return data
}

export default function RegisterPage() {
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({}) // lỗi của từng ô
  const [formError, setFormError] = useState('') // lỗi chung
  const [sending, setSending] = useState(false)
  const [isFull, setIsFull] = useState(false)

  // Báo ngay khi mở trang, để không phải điền xong mới biết là đã đủ người.
  useEffect(() => {
    checkSignupOpen().then((open) => {
      if (open === false) setIsFull(true)
    })
  }, [])

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  // Trả về câu báo lỗi, hoặc '' nếu đăng ký được.
  async function register(name, email) {
    const open = await checkSignupOpen()
    if (open === null) return NETWORK_ERROR
    if (open === false) {
      setIsFull(true)
      return ''
    }

    setPendingLoginPassword(email, form.password, { fromRegister: true })
    const { error } = await supabase.auth.signUp({
      email,
      password: form.password,
      options: { data: { display_name: name } },
    })
    if (!error) return '' // GuestOnly tự chuyển sang trang chủ
    clearPendingLoginPassword()

    // Có thể người khác vừa lấy chỗ cuối cùng, nên hỏi lại để báo đúng lý do.
    if ((await checkSignupOpen()) === false) setIsFull(true)
    return getAuthErrorMessage(error)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    // normalize: gộp chữ và dấu tiếng Việt thành một ký tự, vì có máy gõ tách rời.
    const name = form.name.normalize('NFC').trim().replace(/\s+/g, ' ')
    const email = form.email.trim()

    const newErrors = validate({ ...form, name, email })
    setErrors(newErrors)
    setFormError('')
    if (Object.keys(newErrors).length > 0) return

    setSending(true)
    setFormError(await register(name, email))
    setSending(false)
  }

  if (isFull) {
    return (
      <AuthLayout>
        <section className="flex flex-col gap-3.5 rounded-[28px] bg-card p-7.5">
          <h1 className="text-[22px] leading-[1.35] font-bold text-balance">Web đã đủ người dùng</h1>
          <p className="text-ink-soft">
            Số tài khoản đã đạt giới hạn nên chưa đăng ký thêm được. Hãy liên hệ người gửi link cho bạn.
          </p>
          <Link
            to="/dang-nhap"
            className="mt-2 flex h-12 items-center self-end press-main rounded-full bg-brand px-6 font-semibold text-on-brand"
          >
            Về trang đăng nhập
          </Link>
        </section>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4.5">
        <h1 className="mb-1.5 text-[30px] leading-[1.3] font-semibold">Tạo tài khoản</h1>
        <TextField label="Tên hiển thị" name="name" autoComplete="nickname" maxLength={50}
          value={form.name} onChange={handleChange} error={errors.name} />
        <TextField label="Email" type="email" name="email" autoComplete="username"
          value={form.email} onChange={handleChange} error={errors.email} />
        <TextField label="Mật khẩu" type="password" name="password" autoComplete="new-password"
          hint="Ít nhất 8 ký tự" value={form.password} onChange={handleChange} error={errors.password} />
        <TextField label="Nhập lại mật khẩu" type="password" name="confirm" autoComplete="new-password"
          value={form.confirm} onChange={handleChange} error={errors.confirm} />
        {formError && (
          <p role="alert" className="text-sm font-medium text-error">
            {formError}
          </p>
        )}
        <button type="submit" disabled={sending}
          className="mt-1.5 h-12 press-main rounded-full bg-brand font-semibold text-on-brand disabled:opacity-60">
          {sending ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}
        </button>
        {sending && (
          <div className="rounded-[22px] bg-card px-4 py-3.5">
            <GardenLoader compact message="Đang gieo khu vườn mới cho bạn…" />
          </div>
        )}
        <p className="text-center">
          Đã có tài khoản?{' '}
          <Link to="/dang-nhap" state={location.state} className="-my-3 inline-block py-3 font-semibold underline">
            Đăng nhập
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
