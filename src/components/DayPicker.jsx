// Nút chọn ngày của bài. Không chọn được ngày tương lai, tính theo giờ Hà Nội.
import { useState } from 'react'
import { formatDayLabel, isAllowedDay } from '../lib/dates.js'
import Icon from './Icon.jsx'

export default function DayPicker({ day, today, onChange, onFutureDay }) {
  // Đang gõ dở ngày bằng bàn phím thì giá trị có lúc chưa hợp lệ, nên giữ riêng ở đây.
  const [typed, setTyped] = useState(null)

  function handleChange(event) {
    const value = event.target.value
    setTyped(value)
    if (isAllowedDay(value, today)) onChange(value)
    else if (value > today) onFutureDay()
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
    <span className="press-plain press-strong relative inline-flex h-11 shrink-0 items-center gap-2 rounded-full border-[1.5px] border-line px-4 text-sm font-medium has-focus-visible:outline-3 has-focus-visible:outline-brand">
      <Icon name="calendar" size={18} />
      {formatDayLabel(day, today)}
      <input
        type="date"
        aria-label="Ngày của bài"
        min="1900-01-01"
        max={today}
        value={typed ?? day}
        onChange={handleChange}
        onBlur={() => setTyped(null)}
        onClick={handleClick}
        className="absolute inset-0 size-full cursor-pointer appearance-none text-base opacity-0"
      />
    </span>
  )
}
