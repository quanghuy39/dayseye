// Cảnh nền khi mở thư: trời, hai vòng sáng, hai quả đồi và vài bông hoa.
// Màu nằm trong index.css: ban ngày màu vàng, buổi tối dùng màu cảnh Tối.
import Flower from './Flower.jsx'

// Vị trí ngang của hoa, và các màu mặc định của hoa.
const FLOWERS = [
  { place: 'left-[4%]', flower: 'cuc', color: '#FDBB2E', face: 'cuoi' },
  { place: 'left-[21%] md:left-[11%]', flower: 'mai', color: '#C6B5F5', face: 'nhe' },
  { place: 'right-[21%] md:right-[11%]', flower: 'sen', color: '#8FB6EA', face: 'buon' },
  { place: 'right-[4%]', flower: 'cuc', color: '#FDBB2E', face: 'cuoi' },
]

export default function LetterScene({ className = '' }) {
  return (
    <div className={`scene fixed inset-0 overflow-hidden bg-(--letter-sky) ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 760 760"
        className="absolute top-1/2 left-1/2 size-[max(93vh,560px)] -translate-x-1/2 -translate-y-1/2"
      >
        <circle cx="380" cy="380" r="380" fill="var(--letter-halo-outer)" />
        <circle cx="380" cy="380" r="290" fill="var(--letter-halo-inner)" />
      </svg>
      <svg viewBox="0 0 1180 204" preserveAspectRatio="none" className="absolute bottom-0 h-1/4 w-full">
        <path d="M0 24C100 36 200 48 320 48C560 48 700 0 940 0C1040 0 1120 8 1180 15V204H0Z" fill="var(--letter-hill-1)" />
        <path
          d="M0 114C160 108 280 84 460 84C660 84 800 116 1000 116C1070 116 1130 112 1180 107V204H0Z"
          fill="var(--letter-hill-2)"
        />
      </svg>
      {FLOWERS.map(({ place, ...flower }) => (
        <svg key={place} viewBox="-39 -98 78 103" className={`absolute bottom-[10%] w-17 md:w-20 ${place}`}>
          <g className="sway">
            <Flower {...flower} stem="var(--letter-stem)" />
          </g>
        </svg>
      ))}
    </div>
  )
}
