// Khung dưới trang viết: chọn ngày, loại, và nhiều cảm xúc theo Mẫu 3 (1 cảm xúc chủ đạo + nhiều cảm xúc đi kèm).
import { useState } from 'react'
import { cleanSecondaryMoods } from '../lib/entryFields.js'
import { MAX_ACTIVE_MOODS } from '../lib/options.js'
import CategoryDialog from './CategoryDialog.jsx'
import DayPicker from './DayPicker.jsx'
import { FlowerIcon } from './Flower.jsx'
import Icon from './Icon.jsx'
import PillSelect from './PillSelect.jsx'

const ADD_CATEGORY = 'them-loai'

export default function EntryOptions({ fields, today, lists, onChange, onReloadLists, onAddMood }) {
  const [addingCategory, setAddingCategory] = useState(false)
  const category = lists.categories.find((item) => item.id === fields.category_id)
  const secondaryIds = cleanSecondaryMoods(fields.secondary_mood_ids, fields.mood_id)
  const pickedSet = new Set([fields.mood_id, ...secondaryIds].filter(Boolean))

  // Cảm xúc đã ẩn chỉ hiện khi bài đang dùng nó (làm chủ đạo hoặc đi kèm).
  const moods = lists.moods.filter((mood) => !mood.is_hidden || pickedSet.has(mood.id))
  const activeCount = lists.moods.filter((mood) => !mood.is_hidden).length
  const moodMap = new Map(lists.moods.map((m) => [m.id, m]))
  const primaryMood = fields.mood_id ? moodMap.get(fields.mood_id) : null
  const secondaryMoods = secondaryIds.map((id) => moodMap.get(id)).filter(Boolean)

  const categoryOptions = lists.categories.map(({ id, name, color }) => ({
    value: id,
    label: name,
    icon: <span className="size-4 shrink-0 rounded-full" style={{ background: color }} />,
  }))
  categoryOptions.push({ value: ADD_CATEGORY, label: 'Thêm loại', icon: <Icon name="plus" size={16} />, separated: true })

  function handleCategory(value) {
    if (value === ADD_CATEGORY) setAddingCategory(true)
    else onChange({ category_id: value })
  }

  async function handleCategoryAdded(id) {
    setAddingCategory(false)
    await onReloadLists()
    onChange({ category_id: id })
  }

  // Chạm lần đầu: chọn làm chủ đạo. Chạm bông khác: thêm/bỏ cảm xúc đi kèm.
  // Chạm lại bông chủ đạo: bỏ nó và đôn bông phụ đầu tiên lên làm chủ đạo (nếu có).
  function handleTapMood(id) {
    if (!fields.mood_id) {
      onChange({ mood_id: id, secondary_mood_ids: [] })
      return
    }
    if (fields.mood_id === id) {
      const [nextPrimary, ...rest] = secondaryIds
      onChange({ mood_id: nextPrimary ?? null, secondary_mood_ids: rest })
      return
    }
    if (secondaryIds.includes(id)) {
      onChange({ secondary_mood_ids: secondaryIds.filter((item) => item !== id) })
      return
    }
    onChange({ secondary_mood_ids: [...secondaryIds, id] })
  }

  // Bấm vào một bông phụ trên thanh tóm tắt để đổi nó lên làm cảm xúc chủ đạo trong 1 chạm.
  function handlePromote(id) {
    if (!id || id === fields.mood_id) return
    const nextSec = secondaryIds.filter((item) => item !== id)
    if (fields.mood_id) nextSec.unshift(fields.mood_id)
    onChange({ mood_id: id, secondary_mood_ids: nextSec })
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Thanh tóm tắt Viên bi ký ức khi đã chọn ít nhất 2 cảm xúc */}
      {primaryMood && secondaryMoods.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-card/85 px-3 py-1.5 text-xs">
          <div className="flex items-center">
            <span
              title={`Chủ đạo: ${primaryMood.name}`}
              className="z-10 inline-flex rounded-full border-2 border-brand bg-card p-0.5"
            >
              <FlowerIcon {...primaryMood} size={24} />
            </span>
            {secondaryMoods.map((mood) => (
              <button
                key={mood.id}
                type="button"
                title={`Bấm để đặt “${mood.name}” làm cảm xúc chủ đạo`}
                onClick={() => handlePromote(mood.id)}
                className="press-soft -ml-1.5 inline-flex rounded-full border-2 border-card bg-card p-0.5"
              >
                <FlowerIcon {...mood} size={20} />
              </button>
            ))}
          </div>
          <span className="min-w-0 flex-1 text-ink-soft">
            <strong className="text-ink">Chủ đạo:</strong> {primaryMood.name} ·{' '}
            <strong className="text-ink">Đi kèm:</strong> {secondaryMoods.map((m) => m.name).join(', ')}
            <span className="hidden sm:inline"> (chạm bông nhỏ để đổi làm chính)</span>
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:gap-4">
        <div className="flex min-w-0 flex-1 gap-2">
          <DayPicker
            day={fields.entry_date}
            today={today}
            onChange={(day) => onChange({ entry_date: day })}
          />
          <PillSelect
            label="Loại nhật ký"
            text={category?.name ?? 'Chọn loại'}
            value={category?.id ?? ''}
            onChange={handleCategory}
            options={categoryOptions}
            className="press-plain press-strong min-w-0 shrink border-[1.5px] border-line"
          />
        </div>

        <p className="hidden text-sm font-semibold md:block lg:w-26 lg:text-right">
          {fields.entry_date === today ? 'Hôm nay' : 'Ngày này'} bạn thấy thế nào?
        </p>

        {/* p-1 -m-1: chừa chỗ cho viền và nhãn Chính / + Phụ. */}
        <div
          role="group"
          aria-label="Cảm xúc"
          className="order-3 -m-1 flex w-full gap-1 overflow-x-auto px-1 pt-2.5 pb-1 md:order-none md:w-auto md:min-w-0 md:grow md:basis-[calc(100%-4rem)] lg:max-w-[62%] lg:flex-none lg:basis-auto"
        >
          {moods.map((mood) => {
            const isPrimary = mood.id === fields.mood_id
            const isSecondary = secondaryIds.includes(mood.id)
            return (
              <button
                key={mood.id}
                type="button"
                aria-pressed={isPrimary || isSecondary}
                onClick={() => handleTapMood(mood.id)}
                className={`relative flex h-18.5 w-17.5 shrink-0 grow flex-col items-center justify-center gap-1 rounded-[20px] border-2 text-[11px] font-semibold tracking-tight md:h-21 md:w-21.5 md:px-1 md:text-[12.5px] md:tracking-normal ${
                  isPrimary
                    ? 'border-ink bg-mood-selected'
                    : isSecondary
                      ? 'border-dashed border-ink-soft bg-selected'
                      : 'press-soft press-strong border-transparent'
                }`}
              >
                {isPrimary && (
                  <span className="absolute -top-2.5 rounded-full bg-brand px-1.75 text-[10px] leading-4 font-bold text-on-brand">
                    Chính
                  </span>
                )}
                {isSecondary && (
                  <span className="absolute -top-2.5 rounded-full bg-ink px-1.75 text-[10px] leading-4 font-bold text-card">
                    + Phụ
                  </span>
                )}
                <FlowerIcon {...mood} size={40} />
                <span className="w-full truncate text-center">{mood.name}</span>
              </button>
            )
          })}
        </div>

        {activeCount < MAX_ACTIVE_MOODS && (
          <button
            type="button"
            title="Thêm cảm xúc"
            aria-label="Thêm cảm xúc"
            onClick={onAddMood}
            className="press-plain press-strong flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-ink-soft md:size-12"
          >
            <Icon name="plus" size={18} />
          </button>
        )}

        {addingCategory && <CategoryDialog onSaved={handleCategoryAdded} onClose={() => setAddingCategory(false)} />}
      </div>
    </div>
  )
}
