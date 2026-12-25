// Phần đổi tên hiển thị ở trang Tài khoản. Email chỉ để xem.
import { useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { cleanName } from '../lib/categoriesMoods.js'
import Button from './Button.jsx'
import TextField from './TextField.jsx'

export default function NameForm() {
  const { user, profile, saveProfile } = useAuth()
  const [name, setName] = useState(profile.display_name)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(event) {
    setName(event.target.value)
    setMessage('')
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newName = cleanName(name)
    setMessage('')
    if (!newName) {
      setError('Hãy nhập tên hiển thị.')
      return
    }
    if (Array.from(newName).length > 50) {
      setError('Tên dài nhất 50 ký tự.')
      return
    }
    setError('')
    setSaving(true)
    const saveError = await saveProfile({ display_name: newName })
    setSaving(false)
    if (saveError) {
      setError(saveError)
      return
    }
    setName(newName)
    setMessage('Đã lưu tên.')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-[28px] bg-card p-5 md:p-6.5">
      <h2 className="text-[17px] font-semibold">Thông tin</h2>
      <TextField label="Tên hiển thị" autoComplete="nickname" value={name} onChange={handleChange} error={error} />
      <div className="wrap-anywhere">
        <p className="text-sm font-semibold">Email</p>
        <p className="text-ink-soft">{user.email}</p>
      </div>
      {message && <p role="status" className="text-sm text-ink-soft">{message}</p>}
      <Button kind="main" type="submit" disabled={saving} className="self-end">
        {saving ? 'Đang lưu…' : 'Lưu tên'}
      </Button>
    </form>
  )
}
