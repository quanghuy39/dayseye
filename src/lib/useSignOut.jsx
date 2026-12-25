// Hook đăng xuất, dùng cho menu tài khoản và trang Cài đặt.
// Còn bài chưa lưu thì hỏi lại trước, vì đăng xuất sẽ xóa các bản tạm trên máy này.
// Nơi dùng phải vẽ signOutDialog ra trang.
import { useState } from 'react'
import Button from '../components/Button.jsx'
import Dialog, { DialogButtons } from '../components/Dialog.jsx'
import ErrorText from '../components/ErrorText.jsx'
import { NETWORK_ERROR } from './authErrors.js'
import { useAuth } from './AuthContext.jsx'
import { listCopies, removeAllCopies } from './localCopies.js'

export function useSignOut() {
  const { user, signingOut, signOut } = useAuth()
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')
  const unsavedCount = asking ? listCopies(user.id).length : 0

  async function signOutNow() {
    setError('')
    // Thành công thì RequireAuth tự chuyển về trang đăng nhập.
    const signOutError = await signOut()
    if (signOutError) {
      setError(NETWORK_ERROR)
      setAsking(true)
    } else {
      removeAllCopies(user.id)
    }
  }

  function startSignOut() {
    if (listCopies(user.id).length > 0) setAsking(true)
    else signOutNow()
  }

  function close() {
    setAsking(false)
    setError('')
  }

  const signOutDialog = asking && (
    <Dialog title={unsavedCount > 0 ? 'Còn bài chưa lưu xong' : 'Chưa đăng xuất được'} onClose={close}>
      {unsavedCount > 0 && (
        <p className="text-ink-soft">
          Có {unsavedCount} bài mới chỉ giữ tạm trên máy này. Đăng xuất bây giờ thì phần chữ chưa lưu sẽ mất hẳn. Muốn
          giữ thì ở lại, mở trang viết và chờ tự lưu.
        </p>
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
