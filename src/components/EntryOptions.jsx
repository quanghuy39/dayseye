// Khung dưới trang viết: chọn ngày, loại, cảm xúc.
import { useState } from 'react'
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
  // Cảm xúc đã ẩn chỉ hiện khi bài đang dùng nó.
  const moods = lists.moods.filter((mood) => !mood.is_hidden || mood.id === fields.mood_id)
  const activeCount = lists.moods.filter((mood) => !mood.is_hidden).length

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

  return (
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

      {/* p-1 -m-1: chừa chỗ cho viền của nút đang được chọn bằng bàn phím. */}
      <div
        role="group"
        aria-label="Cảm xúc"
        className="order-3 -m-1 flex w-full gap-0.5 overflow-x-auto p-1 md:order-none md:w-auto md:min-w-0 md:grow md:basis-[calc(100%-4rem)] md:gap-1 lg:max-w-[60%] lg:flex-none lg:basis-auto"
      >
        {moods.map((mood) => {
          const selected = mood.id === fields.mood_id
          return (
            <button
              key={mood.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange({ mood_id: selected ? null : mood.id })} // bấm lại lần nữa thì bỏ chọn
              className={`flex h-18.5 w-17.5 shrink-0 grow flex-col items-center justify-center gap-1 rounded-[20px] text-[11px] font-semibold tracking-tight md:h-21 md:w-23 md:px-1 md:tracking-normal md:text-[13px] ${
                selected ? 'bg-mood-selected' : 'press-soft press-strong'
              }`}
            >
              <FlowerIcon {...mood} size={42} />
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
  )
}
