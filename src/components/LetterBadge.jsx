// Số thư đã đến ngày mà chưa mở, hiện trên mục Thư. Không có thư nào thì không hiện gì.
export default function LetterBadge({ count, className }) {
  if (count === 0) return null
  return (
    <span
      className={`flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-seal px-1.5 text-xs font-bold text-white ${className}`}
    >
      {count}
      <span className="sr-only"> thư đã đến ngày mở</span>
    </span>
  )
}
