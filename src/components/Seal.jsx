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

// Phong bì nhỏ của thư đã mở, dùng như một icon.
export function OldEnvelopeIcon() {
  return (
    <span className="relative block w-11.5 shrink-0">
      <svg viewBox="0 0 188 134" aria-hidden="true" className="block w-full">
        <rect width="188" height="134" rx="12" fill="var(--old-envelope)" />
        <path d="M4 128L74 62M184 128L114 62" className="stroke-(--old-envelope-line)" strokeWidth="3" />
        <path d="M0 14Q0 0 14 0H174Q188 0 188 14L104 78Q94 85 84 78z" fill="var(--old-envelope-flap)" />
      </svg>
      <SealIcon className="absolute top-[53%] left-1/2 size-3.5 -translate-1/2" />
    </span>
  )
}
