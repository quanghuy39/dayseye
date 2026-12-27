// Cây của một ngày trong khu vườn và Lịch viết. Đặt trong thẻ <svg>, gốc cây ở điểm (0, 0).
// state do garden.js tính. Đất trống và ngày chưa tới thì không có cây.
// Lớp stalk là phần lắc hoặc nhún khi chạm (Flower tự có lớp này), xem mục 12 của index.css.
import Flower, { Bud, Leaf, Sprout } from './Flower.jsx'
import { SavedPot } from './StreakCan.jsx'

export default function DayPlant({ state, mood, stem, leaf, sprout = stem }) {
  if (state === 'flower') return <Flower {...mood} stem={stem} playful />
  if (state === 'bud') {
    return (
      <g className="stalk">
        <rect x="-20" y="-76" width="40" height="78" fill="transparent" />
        <Bud color={mood.color} stem={stem} />
      </g>
    )
  }
  if (state === 'leaf') {
    return (
      <g className="stalk">
        <rect x="-20" y="-76" width="40" height="78" fill="transparent" />
        <Leaf stem={stem} color={leaf} />
      </g>
    )
  }
  if (state === 'saved') {
    return (
      <g className="stalk">
        <rect x="-20" y="-76" width="40" height="78" fill="transparent" />
        <SavedPot stem={stem} />
      </g>
    )
  }
  if (state === 'sprout') {
    return (
      <g className="stalk sprout">
        <rect x="-20" y="-46" width="40" height="48" fill="transparent" />
        <Sprout color={sprout} />
      </g>
    )
  }
  return null
}

// Bình tưới có giọt nước cho ngày còn tưới được (mục 2.13). Lấy nét vẽ từ khu-vuon-nha-kinh.html.
export function WateringCan({ className = '', transform }) {
  return (
    <g className={className} transform={transform}>
      <g transform="rotate(-10 0 -14)">
        <path d="M17 -10L34 -28" stroke="#5fa899" strokeWidth="6" strokeLinecap="round" />
        <path d="M29 -34L41 -24" stroke="#5fa899" strokeWidth="6" strokeLinecap="round" />
        <path d="M-14 -24Q-30 -26 -28 -12Q-26 -3 -15 -5" fill="none" stroke="#5fa899" strokeWidth="5" strokeLinecap="round" />
        <path d="M-16 -28H17L19 -2Q19 0 16 0H-15Q-18 0 -18 -2z" fill="#7cc4b4" />
        <ellipse cx="0.5" cy="-28" rx="16.5" ry="4" fill="#4d9384" />
        <circle cx="42" cy="-16" r="2.6" fill="#8fd3f4" />
        <circle cx="46" cy="-7" r="2.1" fill="#8fd3f4" />
      </g>
    </g>
  )
}
