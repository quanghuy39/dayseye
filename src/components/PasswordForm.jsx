// Phần đổi mật khẩu ở trang Tài khoản. Supabase kiểm tra mật khẩu hiện tại, sai thì không đổi
// (mục require_current_password trong supabase/config.jsonc).
import { useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { getAuthErrorMessage } from '../lib/authErrors.js'
import { useKeys } from '../lib/KeyContext.jsx'
import { checkNewPassword } from '../lib/password.js'
import Button from './Button.jsx'
import ErrorText from './ErrorText.jsx'
import TextField from './TextField.jsx'

const EMPTY = { current: '', password: '', confirm: '' }

export default function PasswordForm() {
  const { user } = useAuth()
  const { changePasswordWithKey } = useKeys()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({}) // lỗi theo tên ô, form là lỗi chung
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = checkNewPassword(form.password, form.confirm)
    if (!form.current) newErrors.current = 'Hãy nhập mật khẩu hiện tại.'
    setErrors(newErrors)
    setMessage('')
    if (Object.keys(newErrors).length > 0) return

    setSaving(true)
    const { error } = await changePasswordWithKey(form.current, form.password)
    setSaving(false)
    if (error) {
      if (error.code === 'UNKNOWN_PASSWORD_CHANGE') {
        setErrors({ form: error.message })
        return
      }
      const field = { current_password_invalid: 'current', same_password: 'password' }[error.code] ?? 'form'
      setErrors({ [field]: error.code ? getAuthErrorMessage(error) : (error.message || getAuthErrorMessage(error)) })
      return
    }
    setForm(EMPTY)
    setMessage('Đã đổi mật khẩu.')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-[28px] bg-card p-5 md:p-6.5">
      <h2 className="text-[17px] font-semibold">Đổi mật khẩu</h2>
      {/* Ô ẩn này để trình duyệt biết mật khẩu mới là của email nào khi hỏi lưu mật khẩu. */}
      <input type="email" name="email" autoComplete="username" value={user.email} readOnly className="hidden" />
      <TextField label="Mật khẩu hiện tại" type="password" name="current" autoComplete="current-password"
        value={form.current} onChange={handleChange} error={errors.current} />
      <TextField label="Mật khẩu mới" type="password" name="password" autoComplete="new-password"
        hint="Ít nhất 8 ký tự" value={form.password} onChange={handleChange} error={errors.password} />
      <TextField label="Nhập lại mật khẩu mới" type="password" name="confirm" autoComplete="new-password"
        value={form.confirm} onChange={handleChange} error={errors.confirm} />
      <p className="text-[13px] text-ink-soft">Đổi xong, các thiết bị khác của bạn sẽ phải đăng nhập lại.</p>
      <ErrorText>{errors.form}</ErrorText>
      {message && <p role="status" className="text-sm text-ink-soft">{message}</p>}
      <Button type="submit" disabled={saving} className="self-end">
        {saving ? 'Đang đổi…' : 'Đổi mật khẩu'}
      </Button>
    </form>
  )
}
