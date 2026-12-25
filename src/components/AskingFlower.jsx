// Bông hoa đang hỏi chuyện ở trang câu hỏi. Đặt ngay trên một thẻ thì gốc cây nằm khuất sau thẻ đó.
import Flower from './Flower.jsx'

export default function AskingFlower({ className }) {
  return (
    <svg viewBox="-34 -92 68 92" aria-hidden="true" className={`overflow-visible ${className}`}>
      <g data-play="asker">
        <g className="sway">
          <Flower flower="cuc" color="var(--color-brand)" face="cuoi" stem="var(--stem)" playful />
        </g>
      </g>
    </svg>
  )
}
