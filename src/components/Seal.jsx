// Hình phong bì và dấu niêm phong. Màu nằm trong index.css.
import { Petals } from './Flower.jsx'

// Đường nứt chia dấu thành nửa trái và nửa phải.
const HALVES = {
  left: 'M-60 -60H4L-6 -28L6 -8L-5 14L5 60H-60z',
  right: 'M60 -60H4L-6 -28L6 -8L-5 14L5 60H60z',
}

// half: 'left' hoặc 'right' thì chỉ vẽ một nửa, dùng cho cảnh dấu nứt ra.
export function SealIcon({ half, className }) {
  return (
    <svg
      viewBox="-46 -46 92 92"
      aria-hidden="true"
      className={`shrink-0 overflow-visible ${className}`}
      style={half && { clipPath: 'none' }}
    >
      {half && (
        <clipPath id={`dau-${half}`}>
          <path d={HALVES[half]} />
        </clipPath>
      )}
      <g clipPath={half && `url(#dau-${half})`}>
        <circle r="46" fill="var(--color-seal)" />
        <circle r="37" fill="none" stroke="var(--seal-mark)" strokeWidth="2.5" />
        <g transform="scale(.9)" fill="var(--seal-mark)">
          <Petals flower="cuc" />
          <circle r="17" />
          <circle r="10" fill="var(--color-seal)" />
        </g>
      </g>
    </svg>
  )
}

// Phần trên của thẻ thư đang niêm phong.
export function EnvelopeTop() {
  return (
    <span className="relative block">
      <svg viewBox="0 0 260 104" preserveAspectRatio="none" aria-hidden="true" className="block h-26 w-full">
        <rect width="260" height="104" fill="var(--envelope)" />
        <path d="M0 0l130 66L260 0z" fill="var(--envelope-flap)" />
      </svg>
      <SealIcon className="absolute top-10 left-1/2 size-12.5 -translate-x-1/2" />
    </span>
  )
}
