// Ô tìm kiếm và các bộ lọc của trang danh sách nhật ký.
import { useEffect, useRef, useState } from 'react'
import { formatMonth } from '../lib/dates.js'
import { FlowerIcon } from './Flower.jsx'
import Icon from './Icon.jsx'
import PillSelect from './PillSelect.jsx'

const SEARCH_DELAY = 400

// Ngừng gõ 0,4 giây mới tìm, để không gửi một lệnh cho mỗi chữ.
function SearchBox({ value, onChange }) {
  const [text, setText] = useState(value)
  const sentRef = useRef(value) // từ khóa ô này đã gửi đi lần cuối
  const timerRef = useRef(null)

  // Từ khóa trên địa chỉ bị đổi từ nơi khác (nút quay lại, nút bỏ lọc) thì cập nhật ô nhập.
  useEffect(() => {
    if (value === sentRef.current) return
    clearTimeout(timerRef.current)
    sentRef.current = value
    setText(value)
  }, [value])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  function handleChange(event) {
    const newText = event.target.value
    setText(newText)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      sentRef.current = newText.trim()
      onChange(newText.trim())
    }, SEARCH_DELAY)
  }

  return (
    <label className="flex h-12 w-full min-w-0 items-center gap-2.5 rounded-full bg-card px-4.5 focus-within:outline-3 focus-within:outline-brand lg:w-auto lg:flex-1">
      <Icon name="search" size={18} />
      <input
        type="search"
        aria-label="Tìm trong nhật ký"
        placeholder="Tìm trong nhật ký"
        autoComplete="off"
        value={text}
        onChange={handleChange}
        className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-soft"
      />
    </label>
  )
}

function CategoryChip({ selected, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`h-11 max-w-60 shrink-0 truncate rounded-full px-4.5 text-sm font-medium ${
        selected ? 'bg-ink text-page' : 'press-soft bg-card'
      }`}
      {...props}
    >
      {children}
    </button>
  )
}

// filters: { text, category, month, mood }. onChange(tên, giá trị), giá trị trống là bỏ lọc.
export default function JournalFilters({ filters, months, lists, onChange, onAddCategory }) {
  const mood = lists.moods.find((item) => item.id === filters.mood)
  // Cảm xúc đã ẩn chỉ có mặt khi còn bài dùng.
  const moods = lists.moods.filter((item) => !item.is_hidden || item.done > 0)
  const monthOptions = [
    { value: '', label: 'Mọi tháng' },
    ...months.map((month) => ({ value: month, label: formatMonth(month) })),
  ]
  const moodOptions = [
    { value: '', label: 'Mọi cảm xúc' },
    ...moods.map((item) => ({
      value: item.id,
      label: item.is_hidden ? `${item.name} (đã ẩn)` : item.name,
      icon: <FlowerIcon {...item} size={26} />,
    })),
  ]
  const pillClass = (active) => (active ? 'bg-ink text-page' : 'press-soft bg-card')

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="flex flex-wrap gap-2 md:gap-3">
        <SearchBox value={filters.text} onChange={(text) => onChange('q', text)} />
        <PillSelect
          label="Lọc theo tháng"
          text={filters.month ? formatMonth(filters.month) : 'Mọi tháng'}
          value={filters.month}
          onChange={(value) => onChange('thang', value)}
          options={monthOptions}
          className={pillClass(filters.month)}
        />
        <PillSelect
          label="Lọc theo cảm xúc"
          text={mood?.name ?? 'Cảm xúc'}
          value={mood?.id ?? ''}
          onChange={(value) => onChange('cam-xuc', value)}
          options={moodOptions}
          className={pillClass(mood)}
        />
      </div>

      {/* Trên điện thoại hàng này cuộn ngang, kéo ra sát mép màn hình. */}
      <div
        role="group"
        aria-label="Lọc theo loại"
        className="-mx-4.5 -my-1 flex gap-2 overflow-x-auto px-4.5 py-1 md:mx-0 md:flex-wrap md:gap-2.5 md:px-0"
      >
        <CategoryChip selected={!filters.category} onClick={() => onChange('loai', '')}>
          Tất cả
        </CategoryChip>
        {lists.categories.map(({ id, name }) => (
          <CategoryChip key={id} selected={filters.category === id} onClick={() => onChange('loai', id)}>
            {name}
          </CategoryChip>
        ))}
        <button
          type="button"
          onClick={onAddCategory}
          className="press-plain press-strong flex h-11 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-dashed border-ink-soft px-4 text-sm font-medium"
        >
          <Icon name="plus" size={16} />
          Thêm loại
        </button>
      </div>
    </div>
  )
}
