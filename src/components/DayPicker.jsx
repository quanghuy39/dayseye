// Nút chọn ngày, mở lịch của trình duyệt. DayPicker là ngày của bài nhật ký, DateButton là phần dùng chung.
import { useState } from 'react'
import { formatDayLabel, isAllowedDay } from '../lib/dates.js'
import Icon from './Icon.jsx'

// Không chọn được ngày tương lai, tính theo giờ Hà Nội.
export default function DayPicker({ day, today, onChange, onFutureDay }) {
  function handleDay(value) {
    if (isAllowedDay(value, today)) onChange(value)
    else if (value > today) onFutureDay()
  }

  return (
    <DateButton
      label="Ngày của bài"
      day={day}
      text={formatDayLabel(day, today)}
      min="1900-01-01"
      max={today}
      onDay={handleDay}
      className="press-strong h-11 rounded-full border-line px-4"
    />
  )
}

// day trống nghĩa là chưa chọn. onDay nhận mọi giá trị vừa chọn, nơi dùng tự xem có hợp lệ không.
export function DateButton({ label, day, text, min, max, onDay, disabled, className }) {
  // Đang gõ dở ngày bằng bàn phím thì giá trị có lúc chưa hợp lệ, nên giữ riêng ở đây.
  const [typed, setTyped] = useState(null)

  function handleChange(event) {
    const value = event.target.value
    setTyped(value)
    onDay(value)
  }

  // Trên máy tính, bấm vào chữ không tự mở lịch nên phải gọi showPicker.
  function handleClick(event) {
    try {
      event.currentTarget.showPicker()
    } catch {
      // Trình duyệt cũ không có showPicker thì tự mở theo cách của nó.
    }
  }

  return (
    <span
      className={`press-plain relative inline-flex shrink-0 items-center gap-2 border-[1.5px] text-sm font-medium has-focus-visible:outline-3 has-focus-visible:outline-brand ${className}`}
    >
      <Icon name="calendar" size={18} />
      {text}
      <input
        type="date"
        aria-label={label}
        min={min}
        max={max}
        disabled={disabled}
        value={typed ?? day ?? ''}
        onChange={handleChange}
        onBlur={() => setTyped(null)}
        onClick={handleClick}
        className="absolute inset-0 size-full cursor-pointer appearance-none text-base disabled:cursor-default opacity-0"
      />
    </span>
  )
}
