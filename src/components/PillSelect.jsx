// Nút hình viên thuốc để chọn trong danh sách. Bên trong là thẻ <select> trong suốt nằm đè lên,
// nên khi bấm sẽ hiện danh sách quen thuộc của từng thiết bị.
import Icon from './Icon.jsx'

export default function PillSelect({ label, text, value, onChange, className = '', children }) {
  return (
    <span
      className={`relative inline-flex h-11 max-w-60 shrink-0 items-center gap-1.5 rounded-full px-4.5 text-sm font-medium has-focus-visible:outline-3 has-focus-visible:outline-brand ${className}`}
    >
      <span className="truncate">{text}</span>
      <Icon name="down" size={16} />
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer appearance-none bg-card text-base text-ink opacity-0"
      >
        {children}
      </select>
    </span>
  )
}
