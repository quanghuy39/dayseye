// Các hộp thoại của thư: chưa đến ngày, xác nhận niêm phong, xóa thư.
import { useState } from 'react'
import { countDays, formatFullDay, formatWeekdayName } from '../lib/dates.js'
import { getDbErrorMessage } from '../lib/dbErrors.js'
import { trashLetter } from '../lib/letters.js'
import { saveAllDrafts } from '../lib/useDraftSaver.js'
import Button from './Button.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import Icon from './Icon.jsx'

export function LockedDialog({ letter, today, onDelete, onClose }) {
  return (
    <Dialog title={`Còn ${countDays(today, letter.open_date)} ngày nữa mới mở được`} onClose={onClose}>
      <span className="order-first flex size-15 items-center justify-center rounded-full bg-note">
        <Icon name="lock" size={26} />
      </span>
      <p className="text-ink-soft wrap-anywhere">
        “{letter.title}” sẽ mở vào {formatFullDay(letter.open_date)}.
      </p>
      <DialogButtons>
        <Button onClick={onDelete} className="text-error">
          Xóa thư
        </Button>
        <Button kind="main" autoFocus onClick={onClose}>
          Đóng
        </Button>
      </DialogButtons>
    </Dialog>
  )
}

// onSeal chạy xong thì trang tự đóng hộp này. Đang gửi thì không cho đóng.
export function SealDialog({ openDay, onSeal, onClose }) {
  const [working, setWorking] = useState(false)

  return (
    <Dialog title="Niêm phong lá thư này?" onClose={() => !working && onClose()}>
      <p className="text-ink-soft">
        Thư sẽ mở được vào {formatWeekdayName(openDay)}, {formatFullDay(openDay)}. Trước ngày đó bạn không xem, không
        sửa và không đổi ngày được, chỉ có thể xóa.
      </p>
      <DialogButtons>
        <Button onClick={onClose} disabled={working}>
          Viết tiếp
        </Button>
        <Button
          kind="main"
          disabled={working}
          onClick={() => {
            setWorking(true)
            onSeal()
          }}
        >
          <Icon name="lock" size={18} />
          {working ? 'Đang niêm phong…' : 'Niêm phong'}
        </Button>
      </DialogButtons>
    </Dialog>
  )
}

export function DeleteLetterDialog({ letter, onDeleted, onClose }) {
  async function handleDelete() {
    // Phản hồi đang viết dở phải lên Supabase trước, để khôi phục thư lại có đủ chữ.
    if (!(await saveAllDrafts())) return 'Phản hồi đang viết chưa lưu được nên chưa xóa thư. Hãy thử lại sau.'
    try {
      await trashLetter(letter.id)
    } catch (error) {
      return getDbErrorMessage(error)
    }
    onDeleted()
  }

  return (
    <ConfirmDialog title="Xóa lá thư này?" confirmLabel="Xóa thư" onConfirm={handleDelete} onClose={onClose}>
      “{letter.title}” {letter.replied_at ? 'và phản hồi ' : ''}được giữ 30 ngày trong “Đã xóa gần đây”, rồi mới xóa hẳn.
      Trong lúc đó bạn không xem được nội dung. Khôi phục thì thư trở lại như cũ.
    </ConfirmDialog>
  )
}
