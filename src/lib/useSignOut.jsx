// Hook đăng xuất, dùng cho menu tài khoản và trang Cài đặt.
// Lần nào đăng xuất cũng hỏi "Bạn còn giữ mã khôi phục không?".
// Nếu còn chữ chưa lưu thì hộp cảnh báo chữ chưa lưu hiện trước.
import { useState } from 'react'
import Button from '../components/Button.jsx'
import Dialog, { DialogButtons } from '../components/Dialog.jsx'
import ErrorText from '../components/ErrorText.jsx'
import { NewRecoveryCodeDialog } from '../components/KeyDialogs.jsx'
import UnsavedList from '../components/UnsavedList.jsx'
import { NETWORK_ERROR } from './authErrors.js'
import { useAuth } from './AuthContext.jsx'
import { removeAllDraftCopies } from './draftCopies.js'
import { removeAllCopies } from './localCopies.js'
import { listUnsaved } from './unsaved.js'
import { closeAllDrafts, saveAllDrafts } from './useDraftSaver.js'

export function useSignOut() {
  const { user, signingOut, signOut } = useAuth()
  // step: null | 'unsaved' | 'confirm_code' | 'new_code'
  const [step, setStep] = useState(null)
  const [error, setError] = useState('')
  const unsaved = step === 'unsaved' && user ? listUnsaved(user.id) : []

  async function signOutNow() {
    setError('')
    const uid = user?.id
    const signOutError = await signOut()
    if (signOutError) {
      setError(NETWORK_ERROR)
      setStep('confirm_code')
    } else {
      closeAllDrafts()
      if (uid) {
        removeAllCopies(uid)
        removeAllDraftCopies(uid)
      }
      setStep(null)
    }
  }

  async function startSignOut() {
    setError('')
    await saveAllDrafts() // chữ vừa gõ chưa tới 2 giây thì lưu nốt, để không phải hỏi
    if (user && listUnsaved(user.id).length > 0) {
      setStep('unsaved')
    } else {
      setStep('confirm_code')
    }
  }

  function close() {
    setStep(null)
    setError('')
  }

  let signOutDialog = null
  if (step === 'unsaved') {
    signOutDialog = (
      <Dialog title="Còn chữ chưa lưu xong" onClose={close}>
        <p className="text-ink-soft">
          Các phần dưới đây mới chỉ giữ tạm trên máy này. Đăng xuất bây giờ thì phần chữ chưa lưu sẽ mất hẳn. Muốn giữ
          thì ở lại, mở ra và chờ tự lưu.
        </p>
        <UnsavedList items={unsaved} onOpen={close} />
        <DialogButtons>
          <Button onClick={() => setStep('confirm_code')}>Vẫn đăng xuất</Button>
          <Button kind="main" onClick={close}>
            Ở lại
          </Button>
        </DialogButtons>
      </Dialog>
    )
  } else if (step === 'confirm_code') {
    signOutDialog = (
      <Dialog title="Bạn còn giữ mã khôi phục không?" onClose={close}>
        <p className="text-ink-soft">
          Đăng xuất sẽ xóa chìa trên máy này. Lần sau đăng nhập bằng mật khẩu là vào lại được. Quên mật khẩu thì mới
          cần mã.
        </p>
        <ErrorText>{error}</ErrorText>
        <DialogButtons>
          <Button onClick={() => setStep('new_code')} disabled={signingOut}>
            Tạo mã mới
          </Button>
          <Button onClick={close} disabled={signingOut}>
            Ở lại
          </Button>
          <Button kind="main" onClick={signOutNow} disabled={signingOut}>
            {signingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
          </Button>
        </DialogButtons>
      </Dialog>
    )
  } else if (step === 'new_code') {
    signOutDialog = (
      <NewRecoveryCodeDialog
        onClose={() => setStep('confirm_code')}
        onDone={() => setStep('confirm_code')}
      />
    )
  }

  return { startSignOut, signingOut, signOutDialog }
}
