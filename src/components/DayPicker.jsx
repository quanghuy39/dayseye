// Nút chọn ngày, bấm vào thì mở lịch (DateDialog.jsx).
// DayPicker là ngày của bài nhật ký, DateButton là phần dùng chung với ngày mở thư.
import { useState } from 'react'
import { formatDayLabel, getEntryRange } from '../lib/dates.js'
import { getWrittenDays } from '../lib/entries.js'
import DateDialog from './DateDialog.jsx'
import Icon from './Icon.jsx'

export default function DayPicker({ day, today, onChange }) {
  const [writtenDays, setWrittenDays] = useState([])

  // Không tải được thì lịch chỉ thiếu chấm, vẫn chọn ngày bình thường.
  function loadWrittenDays() {
    getWrittenDays().then(({ written }) => setWrittenDays(written), () => {})
  }

  return (
    <DateButton
      text={formatDayLabel(day, today)}
      onOpen={loadWrittenDays}
      className="press-strong h-11 rounded-full border-line px-4"
      dialog={{ title: 'Ngày của bài', day, today, range: getEntryRange(today), markedDays: writtenDays, hasToday: true }}
      onDay={onChange}
    >
      <span className="size-1.75 shrink-0 rounded-full bg-(--written-dot)" />
      Ngày đã viết. Chọn ngày cũ là viết bù.
    </DateButton>
  )
}

// dialog là các thông tin gửi cho DateDialog. children là dòng chú thích dưới lịch.
export function DateButton({ text, dialog, onOpen, onDay, disabled, className, children }) {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpen(event) {
    // Safari không tự đưa con trỏ vào nút khi bấm. Nếu con trỏ còn ở ô soạn thảo lúc hộp mở ra
    // thì đóng hộp xong gõ sẽ không ra chữ, nên phải tự đưa con trỏ vào nút trước.
    event.currentTarget.focus()
    setIsOpen(true)
    onOpen?.()
  }

  return (
    <>
      <button
        type="button"
        aria-label={`${dialog.title}: ${text}`}
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={handleOpen}
        className={`press-plain inline-flex shrink-0 items-center gap-2 border-[1.5px] text-sm font-medium ${className}`}
      >
        <Icon name="calendar" size={18} />
        {text}
      </button>
      {isOpen && (
        <DateDialog
          {...dialog}
          onPick={(day) => {
            setIsOpen(false)
            onDay(day)
          }}
          onClose={() => setIsOpen(false)}
        >
          {children}
        </DateDialog>
      )}
    </>
  )
}
