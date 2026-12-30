// Thẻ "Khóa nhật ký" ở trang Tài khoản: hiện trạng thái khóa, kiểm tra mã và tạo mã mới.
import { useState } from 'react'
import { formatFullDay, toDay } from '../lib/dates.js'
import { useKeys } from '../lib/KeyContext.jsx'
import Button from './Button.jsx'
import { CheckRecoveryCodeDialog, NewRecoveryCodeDialog } from './KeyDialogs.jsx'

export default function KeyCard() {
  const { keyRow } = useKeys()
  const [dialog, setDialog] = useState(null) // null | 'check' | 'new'
  const [justChecked, setJustChecked] = useState(false)

  if (!keyRow) return null

  const checkedAt = keyRow.recovery_checked_at || keyRow.created_at
  const whenText = justChecked
    ? 'Vừa kiểm tra xong'
    : checkedAt
      ? `Kiểm tra gần nhất: ${formatFullDay(toDay(new Date(checkedAt)))}`
      : ''

  return (
    <>
      <section className="flex flex-col gap-3.5 rounded-[28px] bg-card p-5 md:p-6.5">
        <h2 className="text-[17px] font-semibold">Khóa nhật ký</h2>
        <p className="text-sm text-ink-soft">
          Người quản lý web mở database cũng không đọc được nội dung bạn viết. Quên mật khẩu thì cần mã khôi phục để mở
          lại.
        </p>
        <p className="text-sm">
          <b>Đang khóa.</b> {whenText}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Button type="button" onClick={() => setDialog('check')}>
            Kiểm tra mã
          </Button>
          <Button type="button" onClick={() => setDialog('new')}>
            Tạo mã mới
          </Button>
        </div>
      </section>

      {dialog === 'check' && (
        <CheckRecoveryCodeDialog
          onClose={() => {
            setDialog(null)
            setJustChecked(true)
          }}
        />
      )}
      {dialog === 'new' && (
        <NewRecoveryCodeDialog
          onClose={() => setDialog(null)}
          onDone={() => {
            setDialog(null)
            setJustChecked(true)
          }}
        />
      )}
    </>
  )
}
