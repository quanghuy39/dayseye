// Một hàng ô vuông để chọn, dùng cho loài hoa, màu, khuôn mặt. drawOption vẽ hình cho từng lựa chọn.
export default function OptionRow({ title, options, value, onChange, drawOption }) {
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

export function ColorDot({ color }) {
  return <span className="size-8 rounded-full border border-black/20" style={{ background: color }} />
}
