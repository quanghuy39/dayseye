// Hook đăng xuất, dùng cho menu tài khoản và trang Cài đặt.
// Còn chữ chưa lưu (nhật ký, câu trả lời, thư, phản hồi) thì hỏi lại trước, vì đăng xuất sẽ xóa các bản tạm trên máy này.
// Nơi dùng phải vẽ signOutDialog ra trang.
import { useState } from 'react'
import { Link } from 'react-router'
import Button from '../components/Button.jsx'
import Dialog, { DialogButtons } from '../components/Dialog.jsx'
import ErrorText from '../components/ErrorText.jsx'
import { NETWORK_ERROR } from './authErrors.js'
import { useAuth } from './AuthContext.jsx'
import { formatShortDay } from './dates.js'
import { getSlotName, listDraftCopies, removeAllDraftCopies } from './draftCopies.js'
import { listCopies, removeAllCopies } from './localCopies.js'
import { closeAllDrafts, saveAllDrafts } from './useDraftSaver.js'

// Mỗi chỗ còn chữ chưa lưu: { to, label } để người dùng mở lại đúng chỗ đó.
function listUnsaved(userId) {
  const entries = listCopies(userId).map(({ id, draftKey, fields }) => ({
    to: id ? `/nhat-ky/${id}/sua` : `/nhat-ky/viet?tam=${draftKey}`,
    label: `Bài nhật ký “${fields.title.trim() || 'Không có tiêu đề'}”`,
  }))
  const places = {}
  for (const { slot } of listDraftCopies(userId)) {
    const { kind, question_date: day, letter_id: letterId } = slot
    if (kind === 'answer') places[getSlotName(slot)] = { to: `/cau-hoi?ngay=${day}`, label: `Câu trả lời ngày ${formatShortDay(day)}` }
    if (kind === 'letter') places[getSlotName(slot)] = { to: '/thu/viet', label: 'Thư đang viết dở' }
    if (kind === 'reply') places[getSlotName(slot)] = { to: `/thu/${letterId}`, label: 'Phản hồi một lá thư' }
  }
  return [...entries, ...Object.values(places)]
}

export function useSignOut() {
  const { user, signingOut, signOut } = useAuth()
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')
  const unsaved = asking ? listUnsaved(user.id) : []

  async function signOutNow() {
    setError('')
    // Thành công thì RequireAuth tự chuyển về trang đăng nhập.
    const signOutError = await signOut()
    if (signOutError) {
      setError(NETWORK_ERROR)
      setAsking(true)
    } else {
      closeAllDrafts()
      removeAllCopies(user.id)
      removeAllDraftCopies(user.id)
    }
  }

  async function startSignOut() {
    await saveAllDrafts() // chữ vừa gõ chưa tới 2 giây thì lưu nốt, để không phải hỏi
    if (listUnsaved(user.id).length > 0) setAsking(true)
    else signOutNow()
  }

  function close() {
    setAsking(false)
    setError('')
  }

  const signOutDialog = asking && (
    <Dialog title={unsaved.length > 0 ? 'Còn chữ chưa lưu xong' : 'Chưa đăng xuất được'} onClose={close}>
      {unsaved.length > 0 && (
        <>
          <p className="text-ink-soft">
            Các phần dưới đây mới chỉ giữ tạm trên máy này. Đăng xuất bây giờ thì phần chữ chưa lưu sẽ mất hẳn. Muốn giữ
            thì ở lại, mở ra và chờ tự lưu.
          </p>
          <ul className="max-h-60 overflow-y-auto">
            {unsaved.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} onClick={close} className="flex min-h-11 items-center font-medium underline wrap-anywhere">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <ErrorText>{error}</ErrorText>
      <DialogButtons>
        <Button onClick={signOutNow} disabled={signingOut}>
          {signingOut ? 'Đang đăng xuất…' : 'Vẫn đăng xuất'}
        </Button>
        <Button kind="main" onClick={close}>
          Ở lại
        </Button>
      </DialogButtons>
    </Dialog>
  )

  return { startSignOut, signingOut, signOutDialog }
}
