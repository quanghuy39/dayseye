// Bông hoa ép dán băng giấy ở cuối mỗi bài. Độ nghiêng lấy theo id của bài nên không đổi mỗi lần tải.
import { pickById } from '../lib/pickById.js'
import Flower from './Flower.jsx'

export default function PressedFlower({ id, flower, color, face }) {
  const flowerAngle = pickById(id, 19) - 9 // từ -9 đến 9 độ
  const tapeAngle = pickById(id, 13) - 9 // từ -9 đến 3 độ

  return (
    <svg viewBox="8 0 76 92" aria-hidden="true" className="w-13 md:w-19">
      <g transform={`translate(46 82) rotate(${flowerAngle}) scale(.86)`}>
        <Flower flower={flower} color={color} face={face} stem="var(--journal-stem)" />
      </g>
      <rect
        x="-27"
        y="-7"
        width="54"
        height="14"
        transform={`translate(46 60) rotate(${tapeAngle})`}
        fill="var(--tape)"
        opacity=".82"
      />
    </svg>
  )
}
