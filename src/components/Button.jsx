// Nút bấm dùng chung. kind: "main" nút chính màu vàng, "dark" nút tối, "plain" nút viền, "danger" nút xóa.
import { Link } from 'react-router'

const KINDS = {
  main: 'press-main bg-brand text-on-brand',
  dark: 'press-dark bg-dark text-white',
  plain: 'press-plain border-[1.5px] border-line bg-card',
  danger: 'press-danger bg-danger text-white',
}

const getClass = (kind, className) =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold disabled:opacity-60 ${KINDS[kind]} ${className}`

export default function Button({ kind = 'plain', className = '', ...props }) {
  return <button type="button" className={getClass(kind, className)} {...props} />
}

// Trông như nút nhưng để chuyển trang.
export function LinkButton({ kind = 'plain', className = '', ...props }) {
  return <Link className={getClass(kind, className)} {...props} />
}

// Nút tròn chỉ có icon. Bắt buộc có label để trình đọc màn hình đọc được.
export function IconButton({ label, className = '', ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`press-soft flex size-11.5 shrink-0 items-center justify-center rounded-full disabled:opacity-60 ${className}`}
      {...props}
    />
  )
}
