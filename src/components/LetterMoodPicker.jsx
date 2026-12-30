// Hàng chọn cảm xúc dùng cho trang viết thư (hỗ trợ nhiều cảm xúc: 1 chủ đạo + nhiều phụ) và ô phản hồi thư.
// Chỉ hiện cảm xúc chưa ẩn; cảm xúc đang chọn mà vừa bị ẩn thì vẫn hiện.
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getMoods } from '../lib/categoriesMoods.js'
import { cleanSecondaryMoods } from '../lib/entryFields.js'
import { MAX_ACTIVE_MOODS } from '../lib/options.js'
import { FlowerIcon } from './Flower.jsx'
import Icon from './Icon.jsx'

export default function LetterMoodPicker({
  value,
  secondaryValue = [],
  onChange,
  onChangeMulti,
  disabled = false,
  label = 'Cảm xúc (không bắt buộc)',
}) {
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
  const multi = typeof onChangeMulti === 'function'
  const secondaryIds = multi ? cleanSecondaryMoods(secondaryValue, value) : []
  const pickedSet = new Set([value, ...secondaryIds].filter(Boolean))
  const visible = moods.filter((mood) => !mood.is_hidden || pickedSet.has(mood.id))
  const activeCount = moods.filter((mood) => !mood.is_hidden).length
  if (visible.length === 0) return null

  const moodMap = new Map(moods.map((m) => [m.id, m]))
  const primaryMood = value ? moodMap.get(value) : null
  const secondaryMoods = secondaryIds.map((id) => moodMap.get(id)).filter(Boolean)

  function handleTap(id) {
    if (!multi) {
      onChange?.(id === value ? null : id)
      return
    }
    if (!value) {
      onChangeMulti({ mood_id: id, secondary_mood_ids: [] })
      return
    }
    if (value === id) {
      const [nextPrimary, ...rest] = secondaryIds
      onChangeMulti({ mood_id: nextPrimary ?? null, secondary_mood_ids: rest })
      return
    }
    if (secondaryIds.includes(id)) {
      onChangeMulti({ mood_id: value, secondary_mood_ids: secondaryIds.filter((x) => x !== id) })
      return
    }
    onChangeMulti({ mood_id: value, secondary_mood_ids: [...secondaryIds, id] })
  }

  function handlePromote(id) {
    if (!multi || !id || id === value) return
    const nextSec = secondaryIds.filter((x) => x !== id)
    if (value) nextSec.unshift(value)
    onChangeMulti({ mood_id: id, secondary_mood_ids: nextSec })
  }

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-ink-soft">{label}</p>
      {multi && primaryMood && secondaryMoods.length > 0 && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5 rounded-2xl bg-(--answer-field) px-2.5 py-1.5 text-[11.5px]">
          <span className="inline-flex rounded-full border-2 border-brand bg-card p-0.5" title={`Chủ đạo: ${primaryMood.name}`}>
            <FlowerIcon {...primaryMood} size={20} />
          </span>
          {secondaryMoods.map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={disabled}
              title={`Bấm để đặt “${m.name}” làm chủ đạo`}
              onClick={() => handlePromote(m.id)}
              className="press-soft -ml-2 inline-flex rounded-full border-2 border-card bg-card p-0.5"
            >
              <FlowerIcon {...m} size={18} />
            </button>
          ))}
          <span className="ml-1 text-ink-soft">Chạm bông nhỏ để đổi làm chính</span>
        </div>
      )}
      <div role="group" aria-label={label} className="-m-1 flex flex-wrap gap-1.5 px-1 pt-2 pb-1">
        {visible.map((mood) => {
          const isPrimary = mood.id === value
          const isSecondary = multi && secondaryIds.includes(mood.id)
          return (
            <button
              key={mood.id}
              type="button"
              disabled={disabled}
              aria-pressed={isPrimary || isSecondary}
              onClick={() => handleTap(mood.id)}
              className={`relative flex w-21.5 flex-col items-center justify-center gap-1 rounded-[16px] px-1 py-2 text-[12px] leading-tight font-semibold ${
                isPrimary
                  ? 'bg-mood-selected ring-2 ring-ink'
                  : isSecondary
                    ? 'border border-dashed border-ink-soft bg-selected'
                    : 'press-soft press-strong bg-(--answer-field)'
              }`}
            >
              {multi && isPrimary && (
                <span className="absolute -top-2 rounded-full bg-brand px-1.5 text-[9.5px] leading-3.5 font-bold text-on-brand">
                  Chính
                </span>
              )}
              {multi && isSecondary && (
                <span className="absolute -top-2 rounded-full bg-ink px-1.5 text-[9.5px] leading-3.5 font-bold text-card">
                  + Phụ
                </span>
              )}
              <FlowerIcon {...mood} size={34} />
              <span className="w-full truncate text-center">{mood.name}</span>
            </button>
          )
        })}
        {!disabled && activeCount < MAX_ACTIVE_MOODS && (
          <Link
            to="/cam-xuc"
            state={{ fromEntry: true }}
            title="Thêm cảm xúc"
            aria-label="Thêm cảm xúc"
            className="press-plain flex min-h-18.5 w-21.5 flex-col items-center justify-center gap-1 rounded-[16px] border-[1.5px] border-dashed border-ink-soft px-1 py-2 text-[12px] font-semibold text-ink-soft"
          >
            <Icon name="plus" size={18} />
            <span>Thêm</span>
          </Link>
        )}
      </div>
    </div>
  )
}
