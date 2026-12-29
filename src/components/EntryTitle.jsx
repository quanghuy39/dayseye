// Hiển thị giờ viết (hh:mm) kèm tiêu đề bài nhật ký (nếu có).
// Dùng chung màu chữ --entry-time (đổi theo cảnh sáng/tối), không hiện icon hay chữ sáng/tối.
import { formatTime } from '../lib/dates.js'

export const NO_TITLE = 'Không có tiêu đề'

export function formatEntryTime(publishedAt) {
  if (!publishedAt) return ''
  const date = new Date(publishedAt)
  if (Number.isNaN(date.getTime())) return ''
  return formatTime(date)
}

export default function EntryTitle({ title, publishedAt, fallback = NO_TITLE, className = '' }) {
  const time = formatEntryTime(publishedAt)
  const clean = (title ?? '').trim()
  if (time && clean) {
    return (
      <span className={`inline-flex min-w-0 items-baseline gap-2 ${className}`}>
        <span className="shrink-0 font-bold tabular-nums text-(--entry-time)">{time}</span>
        <span className="truncate">{clean}</span>
      </span>
    )
  }
  if (time) {
    return <span className={`font-bold tabular-nums text-(--entry-time) ${className}`}>{time}</span>
  }
  if (clean) return clean
  return fallback
}
