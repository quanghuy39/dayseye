// Trang Tài khoản: ảnh đại diện, tên, email, mật khẩu và xóa tài khoản của chính mình.
import AvatarForm from '../components/AvatarForm.jsx'
import DeleteAccountCard from '../components/DeleteAccountCard.jsx'
import KeyCard from '../components/KeyCard.jsx'
import LoadError from '../components/LoadError.jsx'
import NameForm from '../components/NameForm.jsx'
import PasswordForm from '../components/PasswordForm.jsx'
import SimplePage from '../components/SimplePage.jsx'
import { useAuth } from '../lib/AuthContext.jsx'

export default function AccountPage() {
  const { profileState, reloadProfile } = useAuth()

  return (
    <SimplePage title="Tài khoản" message={null}>
      {profileState === 'loading' && <p className="mt-4 text-ink-soft">Đang tải…</p>}
      {profileState === 'error' && <LoadError message="Không tải được thông tin tài khoản." onRetry={reloadProfile} />}
      {profileState === 'ready' && (
        <>
          <div className="mt-4 grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
            <div className="flex flex-col gap-4">
              <KeyCard />
              <AvatarForm />
            </div>
            <div className="flex flex-col gap-4">
              <NameForm />
              <PasswordForm />
            </div>
          </div>
          <DeleteAccountCard />
        </>
      )}
    </SimplePage>
  )
}
