// Hiển thị tiêu đề bài nhật ký: nếu không có tiêu đề nhưng có cảm xúc thì vẽ bông hoa không thân.
import { FlowerIcon } from './Flower.jsx'

export const NO_TITLE = 'Không có tiêu đề'

export default function EntryTitle({ title, mood, size = 26, fallback = NO_TITLE, className = '' }) {
  const clean = (title ?? '').trim()
  if (clean) return clean
  if (mood) {
    return (
      <span className={`inline-flex items-center align-middle ${className}`} title={mood.name}>
        <FlowerIcon flower={mood.flower} color={mood.color} face={mood.face} size={size} />
        <span className="sr-only">{fallback}</span>
      </span>
    )
  }
  return fallback
}
