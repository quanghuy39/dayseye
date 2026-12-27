// Khách ghé vườn và đom đóm trong khu vườn ở trang chủ.
// File này chỉ vẽ hình. Chỗ đậu do guests.js tính, việc bay do guestFlight.js lo.
import { useEffect, useLayoutEffect, useRef } from 'react'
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

// animals: các con vật đang hiện ({ instanceId, kind, usesRare }). Nếu truyền kinds (kiểu cũ) vẫn hoạt động.
export default function GardenGuests({ animals, kinds, spots, isNight, isPhone, newGuests, active = true }) {
  const area = useRef(null)
  const flock = useRef(null)
  const items = animals ?? (kinds ?? []).map((kind) => ({ instanceId: `kind:${kind}`, kind, usesRare: false }))
  const itemsKey = items.map((item) => item.instanceId).join(',')

  // React gọi destroy khi rời trang chủ, nên không còn vòng lặp nào chạy ngầm.
  useLayoutEffect(() => {
    flock.current = createFlock(area.current)
    flock.current.setActive(active)
    return () => flock.current.destroy()
  }, [])
  useEffect(() => {
    flock.current?.setActive(active)
  }, [active])
  useLayoutEffect(() => {
    flock.current.update(spots, isNight, newGuests, isPhone)
  }, [itemsKey, spots, isNight, newGuests, isPhone])

  return (
    <div ref={area} aria-hidden="true">
      {items.map((item) => (
        <div key={item.instanceId} data-guest-id={item.instanceId} data-guest={item.kind} className={`guest guest-${item.kind}`}>
          <svg viewBox={VIEW_BOXES[item.kind]} style={{ width: 52 * SIZES[item.kind] * (isPhone ? PHONE_SCALE : 1) }}>
            <g data-play="guest">
              <Guest kind={item.kind} rare={Boolean(item.usesRare)} />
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
