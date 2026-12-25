// Ô nhập một dòng, gồm nhãn, gợi ý và lỗi. Các thuộc tính khác được chuyển thẳng vào <input>.
import { useId } from 'react'

export default function TextField({ label, hint, error, invalid = Boolean(error), ...inputProps }) {
  const id = useId()
  const note = error || hint

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {/* Chữ 16px (text-base): nhỏ hơn thì iPhone và iPad tự phóng to trang khi bấm vào ô. */}
      <input
        id={id}
        aria-invalid={invalid}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`h-12.5 w-full rounded-2xl border-[1.5px] bg-card px-4.5 text-base ${invalid ? 'border-error' : 'border-line'}`}
        {...inputProps}
      />
      {note && (
        <span id={`${id}-note`} className={`text-[13px] ${error ? 'font-medium text-error' : 'text-ink-soft'}`}>
          {note}
        </span>
      )}
    </div>
  )
}
