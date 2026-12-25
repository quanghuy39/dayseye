// Cây của một ngày trong khu vườn và Lịch viết. Đặt trong thẻ <svg>, gốc cây ở điểm (0, 0).
// state do garden.js tính. Đất trống và ngày chưa tới thì không có cây.
import Flower, { Bud, Leaf, Sprout } from './Flower.jsx'

export default function DayPlant({ state, mood, stem, leaf, sprout = stem }) {
  if (state === 'flower') return <Flower {...mood} stem={stem} />
  if (state === 'bud') return <Bud color={mood.color} stem={stem} />
  if (state === 'leaf') return <Leaf stem={stem} color={leaf} />
  if (state === 'sprout') return <Sprout color={sprout} />
  return null
}
