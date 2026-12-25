// Nút bấm dùng chung. kind: "main" nút chính màu vàng, "plain" nút viền, "danger" nút xóa.
const KINDS = {
  main: 'press-main bg-brand text-on-brand',
  plain: 'press-plain border-[1.5px] border-line bg-card text-ink',
  danger: 'press-danger bg-danger text-white',
}

export default function Button({ kind = 'plain', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold disabled:opacity-60 ${KINDS[kind]} ${className}`}
      {...props}
    />
  )
}

// Nút tròn chỉ có icon. Bắt buộc có label để trình đọc màn hình đọc được.
export function IconButton({ label, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`press-soft flex size-11.5 shrink-0 items-center justify-center rounded-full disabled:opacity-60 ${className}`}
      {...props}
    />
  )
}
