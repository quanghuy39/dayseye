// Trang cài đặt: tên, email và nút đăng xuất. Phần còn lại làm ở giai đoạn 5.
import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import SimplePage from '../components/SimplePage.jsx'
import { NETWORK_ERROR } from '../lib/authErrors.js'
import { useAuth } from '../lib/AuthContext.jsx'

export default function SettingsPage() {
  const { user, displayName, signingOut, signOut } = useAuth()
  const [error, setError] = useState('')

  async function handleSignOut() {
    setError('')
    // Thành công thì RequireAuth tự chuyển về trang đăng nhập.
    const signOutError = await signOut()
    if (signOutError) setError(NETWORK_ERROR)
  }

  return (
    <SimplePage title="Cài đặt" message={null}>
      <div className="mt-4 flex max-w-140 flex-col gap-4">
        <section className="flex items-center gap-3.5 rounded-3xl bg-card p-4.5">
          <Avatar name={displayName} className="size-13.5 text-xl" />
          {/* min-w-0 và wrap-anywhere: tên hoặc email dài thì xuống dòng, không tràn ra ngoài. */}
          <div className="min-w-0 wrap-anywhere">
            <p className="text-[17px] font-semibold">{displayName}</p>
            <p className="text-sm text-ink-soft">{user.email}</p>
          </div>
        </section>
        {error && (
          <p role="alert" className="text-sm font-medium text-error">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="h-12 rounded-full border-[1.5px] border-line bg-card font-semibold disabled:opacity-60"
        >
          {signingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
        </button>
      </div>
    </SimplePage>
  )
}
