// Form thêm hoặc sửa một cảm xúc, có hình xem trước đổi ngay khi chọn.
import { useState } from 'react'
import { saveMood } from '../lib/categoriesMoods.js'
import { FACES, FLOWERS, MOOD_COLORS } from '../lib/options.js'
import Button, { IconButton } from './Button.jsx'
import ErrorText from './ErrorText.jsx'
import Flower, { Face, FlowerIcon } from './Flower.jsx'
import Icon from './Icon.jsx'
import TextField from './TextField.jsx'

const NEW_MOOD = { name: '', flower: 'cuc', color: '#FDBB2E', face: 'cuoi' }

// Một hàng lựa chọn. drawOption vẽ hình cho từng lựa chọn.
function OptionRow({ title, options, value, onChange, drawOption }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-label={option.label}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={`press-soft press-strong flex size-12 items-center justify-center rounded-[18px] border-[2.5px] bg-field ${
              option.value === value ? 'border-ink' : 'border-transparent'
            }`}
          >
            {drawOption(option.value)}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

// mood trống thì là thêm mới. onBack chỉ dùng cho nút quay lại trên điện thoại.
export default function MoodForm({ mood, onSaved, onCancel, onBack }) {
  const [draft, setDraft] = useState(mood ?? NEW_MOOD)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const title = mood ? 'Sửa cảm xúc' : 'Thêm cảm xúc'

  const change = (name) => (value) => setDraft({ ...draft, [name]: value })

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    const message = await saveMood(draft)
    setSaving(false)
    if (message) setError(message)
    else onSaved()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-dvh flex-col overflow-hidden bg-card md:min-h-0 md:rounded-[28px]">
      <div className="relative h-49 shrink-0 bg-highlight md:h-53">
        <svg
          viewBox="0 0 560 212"
          preserveAspectRatio="xMidYMax slice"
          role="img"
          aria-label="Xem trước hoa"
          className="absolute inset-0 size-full"
        >
          <path d="M-40 176Q280 140 600 176V212H-40z" fill="var(--color-garden)" />
          <g transform="translate(280 166) scale(1.45)">
            <Flower flower={draft.flower} color={draft.color} face={draft.face} stem="#2c3d12" />
          </g>
        </svg>
        <IconButton
          label="Quay lại"
          onClick={onBack}
          className="absolute top-[calc(20px+env(safe-area-inset-top))] left-4.5 bg-card md:hidden"
        >
          <Icon name="back" />
        </IconButton>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 pt-4.5 pb-[calc(18px+env(safe-area-inset-bottom))] md:px-6.5 md:pb-5">
        <h2 className="text-[22px] font-bold md:text-[17px] md:font-semibold">{title}</h2>
        <TextField
          label="Tên cảm xúc"
          maxLength={50}
          autoComplete="off"
          value={draft.name}
          onChange={(event) => change('name')(event.target.value)}
        />
        <OptionRow
          title="Loài hoa"
          options={FLOWERS}
          value={draft.flower}
          onChange={change('flower')}
          drawOption={(value) => <FlowerIcon flower={value} color="var(--flower-option)" size={36} />}
        />
        <OptionRow
          title="Màu"
          options={MOOD_COLORS}
          value={draft.color}
          onChange={change('color')}
          drawOption={(value) => <span className="size-8 rounded-full border border-black/20" style={{ background: value }} />}
        />
        <OptionRow
          title="Khuôn mặt"
          options={FACES}
          value={draft.face}
          onChange={change('face')}
          drawOption={(value) => (
            <svg width="36" height="36" viewBox="-12 -12 24 24" aria-hidden="true">
              <Face face={value} color="currentColor" />
            </svg>
          )}
        />
        <ErrorText>{error}</ErrorText>
        <div className="mt-auto flex justify-end gap-2.5 pt-2">
          <Button onClick={onCancel} className="max-md:hidden">
            Hủy
          </Button>
          <Button kind="main" type="submit" disabled={saving} className="flex-1 md:flex-none">
            {saving ? 'Đang lưu…' : mood ? 'Lưu thay đổi' : 'Thêm cảm xúc'}
          </Button>
        </div>
      </div>
    </form>
  )
}
