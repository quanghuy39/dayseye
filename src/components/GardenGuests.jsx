// Khách ghé vườn và đom đóm trong khu vườn ở trang chủ.
// File này chỉ vẽ hình. Chỗ đậu do guests.js tính, việc bay do guestFlight.js lo.
import { useLayoutEffect, useRef } from 'react'
import { createFlock } from '../lib/guestFlight.js'
import Guest from './Guest.jsx'

const SIZES = { butterfly: 1.08, bee: 0.76, snail: 0.88, bird: 1.04, rabbit: 0.84 }
const PHONE_SCALE = 0.68
const VIEW_BOXES = {
  butterfly: '-28 -45 56 50',
  bee: '-28 -45 56 50',
  snail: '-22 -32 48 36',
  bird: '-34 -48 66 52',
  rabbit: '-30 -66 60 70',
}

// kinds: các khách đang hiện. spots: chỗ đậu. newGuests: mảng kind vừa mở khóa, sẽ vào từ bên phải.
export default function GardenGuests({ kinds, spots, isNight, isPhone, newGuests }) {
  const area = useRef(null)
  const flock = useRef(null)

  // React gọi destroy khi rời trang chủ, nên không còn vòng lặp nào chạy ngầm.
  useLayoutEffect(() => {
    flock.current = createFlock(area.current)
    return () => flock.current.destroy()
  }, [])
  useLayoutEffect(() => {
    flock.current.update(spots, isNight, newGuests)
  }, [kinds, spots, isNight, newGuests])

  return (
    <div ref={area} aria-hidden="true">
      {kinds.map((kind) => (
        <div key={kind} data-guest={kind} className={`guest guest-${kind}`}>
          <svg viewBox={VIEW_BOXES[kind]} style={{ width: 52 * SIZES[kind] * (isPhone ? PHONE_SCALE : 1) }}>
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
