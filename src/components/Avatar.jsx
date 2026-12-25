// Ảnh đại diện: hình tròn có chữ cái đầu của tên. Cỡ do nơi dùng quyết định qua className.
export default function Avatar({ name, className }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-avatar font-bold text-on-brand ${className}`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
