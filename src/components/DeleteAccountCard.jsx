// Thẻ và hộp thoại xác nhận 2 bước để xóa vĩnh viễn tài khoản ở trang Tài khoản.
// Yêu cầu nhập lại mật khẩu hiện tại và gõ "XOA TAI KHOAN", sau đó gọi RPC delete_my_account().
import { useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { getAuthErrorMessage, NETWORK_ERROR } from '../lib/authErrors.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { removeAllDraftCopies } from '../lib/draftCopies.js'
import { clearEntrySearchCache } from '../lib/entries.js'
import { clearLocalKeysForUser, clearPendingLoginPassword } from '../lib/keyStore.js'
import { removeAllCopies } from '../lib/localCopies.js'
import { clearCache } from '../lib/pageCache.js'
import { supabase } from '../lib/supabase.js'
import { closeAllDrafts } from '../lib/useDraftSaver.js'
import { clearVault } from '../lib/vault.js'
import BackupDialog from './BackupDialog.jsx'
import Button from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import ErrorText from './ErrorText.jsx'
import TextField from './TextField.jsx'

const REQUIRED_PHRASE = 'XOA TAI KHOAN'
export const DELETED_NOTICE_KEY = 'dayseye_account_deleted'

export default function DeleteAccountCard() {
  const { user } = useAuth()
  // step: null | 'step1' | 'step2'
  const [step, setStep] = useState(null)
  const [backupOpen, setBackupOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [phrase, setPhrase] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [formError, setFormError] = useState('')
  const [deleting, setDeleting] = useState(false)

  function openStep1() {
    setFormError('')
    setStep('step1')
  }

  function openStep2() {
    setPassword('')
    setPhrase('')
    setPasswordError('')
    setFormError('')
    setStep('step2')
  }

  function closeDialogs() {
    if (deleting) return
    setStep(null)
    setPasswordError('')
    setFormError('')
  }

  const canSubmit = password.length > 0 && phrase.trim() === REQUIRED_PHRASE && !deleting

  async function handleDelete(event) {
    event.preventDefault()
    if (!canSubmit || !user?.email) return

    setPasswordError('')
    setFormError('')
    setDeleting(true)

    // Bước 1: xác thực lại mật khẩu hiện tại để tránh người khác cầm máy xóa nhầm.
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password,
    })
    if (authError) {
      setDeleting(false)
      if (authError.code === 'invalid_credentials') {
        setPasswordError('Mật khẩu hiện tại không đúng.')
      } else {
        setFormError(getAuthErrorMessage(authError) || NETWORK_ERROR)
      }
      return
    }

    // Bước 2: gọi hàm RPC xóa vĩnh viễn tài khoản (ON DELETE CASCADE dọn sạch 15 bảng dữ liệu).
    const uid = user.id
    const { error: rpcError } = await supabase.rpc('delete_my_account')
    if (rpcError) {
      setDeleting(false)
      setFormError(getDbErrorMessage(rpcError))
      return
    }

    // Bước 3: dọn sạch chìa khóa mã hóa, nháp tạm và cache trên thiết bị này.
    closeAllDrafts()
    removeAllCopies(uid)
    removeAllDraftCopies(uid)
    await clearLocalKeysForUser(uid)
    clearVault()
    clearEntrySearchCache()
    clearPendingLoginPassword()
    clearCache()

    try {
      sessionStorage.setItem(DELETED_NOTICE_KEY, '1')
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage.
    }

    await supabase.auth.signOut({ scope: 'local' })
  }

  return (
    <>
      <section className="mt-4 flex flex-col gap-3.5 rounded-[28px] border-[1.5px] border-line bg-card p-5 md:mt-5 md:p-6.5">
        <h2 className="text-[17px] font-semibold text-error">Xóa tài khoản</h2>
        <p className="text-sm text-ink-soft">
          Xóa vĩnh viễn tài khoản và toàn bộ bài nhật ký, thư tương lai, câu trả lời, khu vườn, lời nhắc và chìa khóa mã
          hóa. Dữ liệu sẽ bị xóa ngay lập tức, không nằm trong Đã xóa gần đây và không thể khôi phục.
        </p>
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button onClick={() => setBackupOpen(true)}>Tải bản sao lưu</Button>
          <Button kind="danger" onClick={openStep1}>
            Xóa tài khoản
          </Button>
        </div>
      </section>

      {step === 'step1' && (
        <Dialog title="Xóa tài khoản vĩnh viễn?" onClose={closeDialogs}>
          <p className="text-sm text-ink-soft">
            Toàn bộ dữ liệu dưới đây sẽ bị xóa ngay lập tức và không thể lấy lại:
          </p>
          <div className="rounded-[20px] bg-field px-4.5 py-3.5 text-sm">
            <ul className="list-disc space-y-1.5 pl-4.5">
              <li>Mọi bài nhật ký, bản nháp và lịch sử chỉnh sửa</li>
              <li>Thư tương lai (kể cả thư chưa đến ngày mở) và câu trả lời 365 ngày</li>
              <li>Khu vườn, nhân vật, hạt giống, cây nhắc nhở và thành tựu</li>
              <li>Khóa nhật ký và thông tin tài khoản</li>
            </ul>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[20px] bg-(--soft-highlight) px-4 py-3 text-sm">
            <span>Nên lưu một bản về máy trước khi xóa.</span>
            <Button
              onClick={() => {
                setStep(null)
                setBackupOpen(true)
              }}
              className="min-h-11 px-4.5 text-sm"
            >
              Tải bản sao lưu
            </Button>
          </div>
          <p className="text-[13px] text-ink-soft">
            Các bản sao lưu cũ trước hôm nay (nếu có) không tự xóa theo. Nếu tài khoản đang bật khóa, nội dung trong bản
            sao lưu cũ vẫn ở dạng đã mã hóa.
          </p>
          <DialogButtons>
            <Button onClick={closeDialogs}>Hủy</Button>
            <Button kind="danger" onClick={openStep2}>
              Tiếp tục xóa
            </Button>
          </DialogButtons>
        </Dialog>
      )}

      {step === 'step2' && (
        <Dialog title="Xác nhận xóa tài khoản" onClose={closeDialogs}>
          <form onSubmit={handleDelete} noValidate className="flex flex-col gap-3.5">
            <p className="text-sm text-ink-soft">
              Nhập lại mật khẩu hiện tại và gõ đúng dòng chữ bên dưới để xác nhận xóa vĩnh viễn tài khoản của bạn.
            </p>
            <TextField
              label="Mật khẩu hiện tại"
              type="password"
              name="current-password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setPasswordError('')
                setFormError('')
              }}
              error={passwordError}
            />
            <TextField
              label={`Gõ ${REQUIRED_PHRASE} để xác nhận`}
              type="text"
              name="confirm-phrase"
              autoComplete="off"
              spellCheck={false}
              placeholder={REQUIRED_PHRASE}
              hint={`Gõ chính xác chữ in hoa không dấu: ${REQUIRED_PHRASE}`}
              value={phrase}
              onChange={(event) => {
                setPhrase(event.target.value)
                setFormError('')
              }}
            />
            <ErrorText>{formError}</ErrorText>
            <DialogButtons>
              <Button onClick={openStep1} disabled={deleting}>
                Quay lại
              </Button>
              <Button onClick={closeDialogs} disabled={deleting}>
                Hủy
              </Button>
              <Button type="submit" kind="danger" disabled={!canSubmit}>
                {deleting ? 'Đang xóa…' : 'Xóa vĩnh viễn'}
              </Button>
            </DialogButtons>
          </form>
        </Dialog>
      )}

      {backupOpen && <BackupDialog onClose={() => setBackupOpen(false)} />}
    </>
  )
}
