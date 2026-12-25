// Hook đăng xuất, dùng cho menu tài khoản và trang Cài đặt.
// Còn chữ chưa lưu (nhật ký, câu trả lời, thư, phản hồi) thì hỏi lại trước, vì đăng xuất sẽ xóa các bản tạm trên máy này.
// Nơi dùng phải vẽ signOutDialog ra trang.
import { useState } from 'react'
import Button from '../components/Button.jsx'
import Dialog, { DialogButtons } from '../components/Dialog.jsx'
import ErrorText from '../components/ErrorText.jsx'
import UnsavedList from '../components/UnsavedList.jsx'
import { NETWORK_ERROR } from './authErrors.js'
import { useAuth } from './AuthContext.jsx'
import { removeAllDraftCopies } from './draftCopies.js'
import { removeAllCopies } from './localCopies.js'
import { listUnsaved } from './unsaved.js'
import { closeAllDrafts, saveAllDrafts } from './useDraftSaver.js'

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
          <UnsavedList items={unsaved} onOpen={close} />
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
