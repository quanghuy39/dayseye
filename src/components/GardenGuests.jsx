// Khách ghé vườn và đom đóm trong khu vườn ở trang chủ.
// File này chỉ vẽ hình. Chỗ đậu do guests.js tính, việc bay do guestFlight.js lo.
import { useLayoutEffect, useRef } from 'react'
import { createFlock } from '../lib/guestFlight.js'
import Guest from './Guest.jsx'

const SIZES = { butterfly: 1.08, bee: 0.76, bird: 1.04 }
const PHONE_SCALE = 0.68

// kinds: các khách đang có. spots: chỗ đậu. newGuest: khách vừa tới, sẽ bay vào từ bên phải.
export default function GardenGuests({ kinds, spots, isNight, isPhone, newGuest }) {
  const area = useRef(null)
  const flock = useRef(null)

  // React gọi destroy khi rời trang chủ, nên không còn vòng lặp nào chạy ngầm.
  useLayoutEffect(() => {
    flock.current = createFlock(area.current)
    return () => flock.current.destroy()
  }, [])
  useLayoutEffect(() => {
    flock.current.update(spots, isNight, newGuest)
  }, [kinds, spots, isNight, newGuest])

  return (
    <div ref={area} aria-hidden="true">
      {kinds.map((kind) => (
        <div key={kind} data-guest={kind} className={`guest guest-${kind}`}>
          {/* Khung vẽ có điểm đậu (0, 0) ở giữa cạnh dưới. */}
          <svg viewBox="-25 -50 50 50" style={{ width: 50 * SIZES[kind] * (isPhone ? PHONE_SCALE : 1) }}>
            <g data-play="guest">
              <Guest kind={kind} />
            </g>
          </svg>
        </div>
      ))}
    </div>
  )
}

// Đom đóm buổi tối. Vẽ trước các ngày nên nằm sau hoa, và không nhận chạm.
export function Fireflies({ isPhone }) {
  const count = isPhone ? 9 : 15
  const [left, width] = isPhone ? [6, 88] : [26, 70] // phần trăm chiều ngang, chừa chỗ của sidebar
  return (
    <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden="true">
      <radialGradient id="firefly-glow">
        <stop offset="0.2" stopColor="#ffe08a" stopOpacity="0.6" />
        <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
      </radialGradient>
      {Array.from({ length: count }, (_, index) => {
        // Nhân với số nguyên tố rồi chia dư cho các con rải đều mà không thành hàng lối.
        const place = { cx: `${left + ((index * 37) % width)}%`, cy: `${(index * 53) % 86}%` }
        return (
          <g
            key={index}
            className="firefly"
            style={{ animationDuration: `${6 + (index % 5)}s`, animationDelay: `${index * -1.3}s` }}
          >
            <g style={{ animationDuration: `${2.4 + (index % 4) * 0.7}s`, animationDelay: `${index * -0.6}s` }}>
              <circle {...place} r="12" fill="url(#firefly-glow)" />
              <circle {...place} r="2.6" fill="#fff3b8" />
            </g>
          </g>
        )
      })}
    </svg>
  )
}
