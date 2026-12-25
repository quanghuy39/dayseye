// Phần chọn ảnh đại diện ở trang Tài khoản. Hình xem trước đổi ngay, bấm "Lưu" mới ghi vào database.
import { useRef, useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { makeAvatarPhoto } from '../lib/avatarPhoto.js'
import { CATEGORY_COLORS, FLOWERS, MOOD_COLORS } from '../lib/options.js'
import Avatar from './Avatar.jsx'
import Button from './Button.jsx'
import ErrorText from './ErrorText.jsx'
import { FlowerIcon } from './Flower.jsx'
import OptionRow, { ColorDot } from './OptionRow.jsx'

const KINDS = [
  { value: 'initial', label: 'Chữ cái' },
  { value: 'flower', label: 'Hoa' },
  { value: 'photo', label: 'Ảnh' },
]

export default function AvatarForm() {
  const { profile, saveProfile } = useAuth()
  const [changes, setChanges] = useState({}) // chỉ gồm những cột vừa đổi mà chưa lưu
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)
  const fileRef = useRef(null)

  const draft = { ...profile, ...changes }
  const hasChanges = Object.keys(changes).some((name) => changes[name] !== profile[name])

  function change(newChanges) {
    setChanges((old) => ({ ...old, ...newChanges }))
    setMessage('')
    setError('')
  }

  function handleCancel() {
    setChanges({})
    setError('')
  }

  async function handleFile(event) {
    const file = event.target.files[0]
    event.target.value = '' // để chọn lại đúng file đó vẫn được
    if (!file) return
    setWorking(true)
    const { photo, error } = await makeAvatarPhoto(file)
    setWorking(false)
    if (error) setError(error)
    else change({ avatar_kind: 'photo', avatar_photo: photo })
  }

  async function handleSave() {
    if (draft.avatar_kind === 'photo' && !draft.avatar_photo) {
      setError('Hãy chọn một ảnh trước khi lưu.')
      return
    }
    setError('')
    setWorking(true)
    const saveError = await saveProfile(changes)
    setWorking(false)
    if (saveError) {
      setError(saveError)
      return
    }
    setChanges({})
    setMessage('Đã lưu ảnh đại diện.')
  }

  return (
    <section className="flex flex-col gap-4 rounded-[28px] bg-card p-5 md:p-6.5">
      <h2 className="text-[17px] font-semibold">Ảnh đại diện</h2>
      <Avatar profile={draft} className="size-32 self-center text-5xl" />

      <div role="group" aria-label="Kiểu ảnh đại diện" className="flex gap-2">
        {KINDS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={draft.avatar_kind === value}
            onClick={() => change({ avatar_kind: value })}
            className={`h-11 flex-1 rounded-full text-sm font-semibold ${
              draft.avatar_kind === value ? 'bg-ink text-page' : 'press-soft press-strong bg-field'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {draft.avatar_kind === 'flower' && (
        <>
          <OptionRow
            title="Loài hoa"
            options={FLOWERS}
            value={draft.avatar_flower}
            onChange={(value) => change({ avatar_flower: value })}
            drawOption={(value) => <FlowerIcon flower={value} color="var(--flower-option)" size={36} />}
          />
          <OptionRow
            title="Màu hoa"
            options={MOOD_COLORS}
            value={draft.avatar_color}
            onChange={(value) => change({ avatar_color: value })}
            drawOption={(value) => <ColorDot color={value} />}
          />
          <OptionRow
            title="Màu nền"
            options={CATEGORY_COLORS}
            value={draft.avatar_background}
            onChange={(value) => change({ avatar_background: value })}
            drawOption={(value) => <ColorDot color={value} />}
          />
        </>
      )}

      {draft.avatar_kind === 'photo' && (
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            aria-label="Chọn ảnh từ máy"
            onChange={handleFile}
            className="hidden"
          />
          <div className="flex flex-wrap gap-2.5">
            <Button onClick={() => fileRef.current.click()} disabled={working}>
              {draft.avatar_photo ? 'Chọn ảnh khác' : 'Chọn ảnh'}
            </Button>
            {draft.avatar_photo && (
              <Button onClick={() => change({ avatar_kind: 'initial', avatar_photo: null })} disabled={working}>
                Gỡ ảnh
              </Button>
            )}
          </div>
          <p className="mt-2 text-[13px] text-ink-soft">
            Ảnh được cắt vuông lấy phần giữa và thu nhỏ ngay trên máy. Ảnh gốc không gửi lên mạng.
          </p>
        </div>
      )}

      <ErrorText>{error}</ErrorText>
      {message && <p role="status" className="text-sm text-ink-soft">{message}</p>}
      <div className="flex justify-end gap-2.5">
        <Button onClick={handleCancel} disabled={working || !hasChanges}>
          Hủy
        </Button>
        <Button kind="main" onClick={handleSave} disabled={working || !hasChanges}>
          Lưu
        </Button>
      </div>
    </section>
  )
}
