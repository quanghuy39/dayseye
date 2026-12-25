// Cây của một ngày trong khu vườn và Lịch viết. Đặt trong thẻ <svg>, gốc cây ở điểm (0, 0).
// state do garden.js tính. Đất trống và ngày chưa tới thì không có cây.
// Lớp stalk là phần lắc hoặc nhún khi chạm (Flower tự có lớp này), xem mục 12 của index.css.
import Flower, { Bud, Leaf, Sprout } from './Flower.jsx'

export default function DayPlant({ state, mood, stem, leaf, sprout = stem }) {
  if (state === 'flower') return <Flower {...mood} stem={stem} playful />
  if (state === 'bud') {
    return (
      <g className="stalk">
        <Bud color={mood.color} stem={stem} />
      </g>
    )
  }
  if (state === 'leaf') {
    return (
      <g className="stalk">
        <Leaf stem={stem} color={leaf} />
      </g>
    )
  }
  if (state === 'sprout') {
    return (
      <g className="stalk sprout">
        <Sprout color={sprout} />
      </g>
    )
  }
  return null
}
