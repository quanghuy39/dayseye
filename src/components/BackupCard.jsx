// Thẻ "Sao lưu" ở trang Cài đặt: mở hộp gom dữ liệu rồi tải file về máy.
import { useState } from 'react'
import BackupDialog from './BackupDialog.jsx'
import Button from './Button.jsx'
import Icon from './Icon.jsx'

export default function BackupCard() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <section className="flex flex-col items-start gap-2.5 rounded-3xl bg-card px-5 py-5 md:px-6.5">
      <h2 className="text-[17px] font-semibold">Sao lưu</h2>
      <p className="text-ink-soft">
        Tải toàn bộ nhật ký, câu trả lời và thư đã mở về máy. Nên làm mỗi tháng một lần.
      </p>
      <Button kind="main" onClick={() => setIsOpen(true)}>
        <Icon name="download" />
        Tải về máy
      </Button>
      {isOpen && <BackupDialog onClose={() => setIsOpen(false)} />}
    </section>
  )
}
