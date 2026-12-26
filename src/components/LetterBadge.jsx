// Số thư đã đến ngày mà chưa mở, hiện trên mục Thư. Không có thư nào thì không hiện gì.
// compact: cỡ nhỏ hơn cho menu dưới trên điện thoại để không che icon.
export default function LetterBadge({ count, compact = false, className = '' }) {
  if (count === 0) return null
  const sizeClass = compact ? 'h-4.5 min-w-4.5 px-1 text-[10px]' : 'h-5.5 min-w-5.5 px-1.5 text-xs'
  return (
    <span
      className={`flex items-center justify-center rounded-full border-[1.5px] border-(--badge-border) bg-seal font-bold text-white ${sizeClass} ${className}`}
    >
      {count}
      <span className="sr-only"> thư đã đến ngày mở</span>
    </span>
  )
}
