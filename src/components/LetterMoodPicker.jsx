// Hàng chọn cảm xúc dùng cho trang viết thư và ô phản hồi thư.
// Chỉ hiện cảm xúc chưa ẩn; cảm xúc đang chọn mà vừa bị ẩn thì vẫn hiện.
import { useEffect, useState } from 'react'
import { getMoods } from '../lib/categoriesMoods.js'
import { FlowerIcon } from './Flower.jsx'

export default function LetterMoodPicker({ value, onChange, disabled = false, label = 'Cảm xúc (không bắt buộc)' }) {
  const [moods, setMoods] = useState(null)

  useEffect(() => {
    let ignore = false
    getMoods().then(
      (list) => {
        if (!ignore) setMoods(list)
      },
      () => {
        if (!ignore) setMoods([])
      },
    )
    return () => {
      ignore = true
    }
  }, [])

  if (!moods) return null
  const visible = moods.filter((mood) => !mood.is_hidden || mood.id === value)
  if (visible.length === 0) return null

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-ink-soft">{label}</p>
      <div role="group" aria-label={label} className="-m-1 flex flex-wrap gap-1.5 p-1">
        {visible.map((mood) => {
          const selected = mood.id === value
          return (
            <button
              key={mood.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onChange(selected ? null : mood.id)}
              className={`flex w-21.5 flex-col items-center justify-center gap-1 rounded-[16px] px-1 py-2 text-[12px] font-semibold leading-tight ${
                selected ? 'bg-mood-selected ring-2 ring-ink' : 'press-soft press-strong bg-(--answer-field)'
              }`}
            >
              <FlowerIcon {...mood} size={34} />
              <span className="w-full truncate text-center">{mood.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
