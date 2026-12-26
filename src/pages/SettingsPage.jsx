// Trang cài đặt: lối vào trang Tài khoản và Cảm xúc của tôi, đăng xuất, loại nhật ký, tải dữ liệu về máy.
import { useState } from 'react'
import { Link } from 'react-router'
import Avatar from '../components/Avatar.jsx'
import BackupCard from '../components/BackupCard.jsx'
import Button from '../components/Button.jsx'
import CategorySettings from '../components/CategorySettings.jsx'
import CharactersDialog from '../components/CharactersDialog.jsx'
import { FlowerIcon } from '../components/Flower.jsx'
import Icon from '../components/Icon.jsx'
import LoadError from '../components/LoadError.jsx'
import SimplePage from '../components/SimplePage.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { useGuide } from '../lib/GuideContext.jsx'
import { useCharacters } from '../lib/useCharacters.js'
import { useLists } from '../lib/useLists.js'
import { useSignOut } from '../lib/useSignOut.jsx'

export default function SettingsPage() {
  const { profile, saveProfile } = useAuth()
  const guide = useGuide()
  const { lists, error, reload } = useLists()
  const charactersState = useCharacters()
  const [isCharactersOpen, setIsCharactersOpen] = useState(false)
  const { startSignOut, signingOut, signOutDialog } = useSignOut()

  return (
    <SimplePage title="Cài đặt" message={null}>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
        <div className="flex flex-col gap-4">
          <Link to="/tai-khoan" className="press-soft flex items-center gap-3.5 rounded-3xl bg-card p-4.5">
            <Avatar profile={profile} className="size-13.5 text-xl" />
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold">Tài khoản</span>
              <span className="block text-sm text-ink-soft">Ảnh đại diện, tên và mật khẩu</span>
            </span>
            <Icon name="next" />
          </Link>
          <section className="flex items-center gap-3 rounded-3xl bg-card px-5 py-5 md:px-6.5">
            <div className="min-w-0 flex-1">
              <h2 className="text-[17px] font-semibold">Cảm xúc của tôi</h2>
              <div className="mt-1.5 flex min-h-9 flex-wrap gap-1.5">
                {lists?.moods
                  .filter((mood) => !mood.is_hidden)
                  .map((mood) => <FlowerIcon key={mood.id} {...mood} size={34} />)}
              </div>
            </div>
            <Link
              to="/cam-xuc"
              className="press-plain flex h-12 shrink-0 items-center rounded-full border-[1.5px] border-line px-6 font-semibold"
              aria-label="Sửa cảm xúc của tôi"
            >
              Sửa
            </Link>
          </section>
          <button
            type="button"
            onClick={() => setIsCharactersOpen(true)}
            className="press-soft flex w-full items-center gap-3.5 rounded-3xl bg-card px-5 py-4.5 text-left md:px-6.5"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold">Khu vườn của tôi</span>
              <span className="block text-sm text-ink-soft">Con vật, cảnh vật và bật tắt khách ghé vườn</span>
            </span>
            <Icon name="next" />
          </button>
          <button
            type="button"
            onClick={() => guide?.startReplay()}
            className="press-soft flex w-full items-center gap-3.5 rounded-3xl bg-card px-5 py-4.5 text-left md:px-6.5"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold">Xem lại chỉ dẫn</span>
              <span className="block text-sm text-ink-soft">Đi lại các chỗ chính ở trang chủ, Câu hỏi và Thư</span>
            </span>
            <Icon name="next" />
          </button>
          <BackupCard />
        </div>

        <div className="flex flex-col gap-4">
          {error && <LoadError message={error} onRetry={reload} />}
          {lists && <CategorySettings categories={lists.categories} onReload={reload} />}
        </div>
      </div>

      <div className="mt-5">
        <Button onClick={startSignOut} disabled={signingOut} className="w-full md:w-auto">
          {signingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
        </Button>
      </div>
      {isCharactersOpen && (
        <CharactersDialog
          {...charactersState}
          showCharacters={profile.show_characters !== false}
          onToggleAll={(next) => saveProfile({ show_characters: next })}
          onToggleOne={charactersState.toggleCharacter}
          onClose={() => setIsCharactersOpen(false)}
        />
      )}
      {signOutDialog}
    </SimplePage>
  )
}
