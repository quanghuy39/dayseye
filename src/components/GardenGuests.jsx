// Khách ghé vườn và đom đóm trong khu vườn ở trang chủ.
// File này chỉ vẽ hình. Chỗ đậu do guests.js tính, việc bay do guestFlight.js lo.
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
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
// Tọa độ tâm hình học và bán kính vòng sáng xoay (Kiểu 1) cho từng loài vật.
const NEW_RING = {
  butterfly: { cx: 0, cy: -14, r: 34 },
  bee: { cx: 1, cy: -15, r: 30 },
  snail: { cx: 2, cy: -12, r: 29 },
  bird: { cx: -1, cy: -21, r: 37 },
  rabbit: { cx: 2, cy: -29, r: 40 },
}

// animals: các con vật đang hiện ({ instanceId, kind, usesRare }). Nếu truyền kinds (kiểu cũ) vẫn hoạt động.
export default function GardenGuests({
  animals,
  kinds,
  spots,
  isNight,
  isPhone,
  newGuests,
  highlightedGuests = [],
  onDismissHighlight,
  pingTick = 0,
  active = true,
}) {
  const area = useRef(null)
  const flock = useRef(null)
  const items = animals ?? (kinds ?? []).map((kind) => ({ instanceId: `kind:${kind}`, kind, usesRare: false }))
  const itemsKey = items.map((item) => item.instanceId).join(',')
  const highlightKey = highlightedGuests.join(',')

  // Chọn đúng 1 con đại diện cho mỗi loài đang được làm nổi bật (ưu tiên con được tặng).
  const highlightedIds = useMemo(() => {
    const ids = new Set()
    for (const kind of highlightedGuests) {
      const same = items.filter((item) => item.kind === kind)
      const picked = same.find((item) => item.source === 'character') ?? same[0]
      if (picked) ids.add(picked.instanceId)
    }
    return ids
  }, [itemsKey, highlightKey])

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

  // Chạm hoặc kéo vị khách mới -> tắt vòng sáng con đó sớm (coi như đã nhận ra).
  useEffect(() => {
    const garden = area.current?.parentElement
    if (!garden || highlightedIds.size === 0 || !onDismissHighlight) return undefined
    const handleInteract = (event) => {
      const guestEl = event.target?.closest?.('[data-guest-id]')
      if (!guestEl) return
      const id = guestEl.dataset.guestId
      const kind = guestEl.dataset.guest
      if (id && kind && highlightedIds.has(id)) onDismissHighlight(kind)
    }
    garden.addEventListener('guest-touch', handleInteract)
    garden.addEventListener('guest-drag-start', handleInteract)
    return () => {
      garden.removeEventListener('guest-touch', handleInteract)
      garden.removeEventListener('guest-drag-start', handleInteract)
    }
  }, [highlightedIds, onDismissHighlight])

  // Bấm vào thẻ thông báo -> con vật đang nổi bật nhún nhẹ chỉ vị trí.
  useEffect(() => {
    if (!pingTick || !area.current || highlightedIds.size === 0) return
    for (const id of highlightedIds) {
      const body = area.current.querySelector(`[data-guest-id="${id}"] .guest-body`)
      body?.animate(
        [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-14px) scale(1.12)' },
          { transform: 'translateY(0) scale(0.96)' },
          { transform: 'translateY(-5px) scale(1.04)' },
          { transform: 'translateY(0) scale(1)' },
        ],
        { duration: 600, easing: 'ease-out' },
      )
    }
  }, [pingTick, highlightedIds])

  return (
    <div ref={area} aria-hidden="true">
      {items.map((item) => {
        const isNew = highlightedIds.has(item.instanceId)
        const ring = NEW_RING[item.kind]
        const gradId = `guest-halo-${item.instanceId.replace(/[^a-zA-Z0-9_-]/g, '')}`
        return (
          <div key={item.instanceId} data-guest-id={item.instanceId} data-guest={item.kind} className={`guest guest-${item.kind}`}>
            <svg viewBox={VIEW_BOXES[item.kind]} style={{ width: 52 * SIZES[item.kind] * (isPhone ? PHONE_SCALE : 1) }}>
              {isNew && ring && (
                <g className="guest-new-fx" transform={`translate(${ring.cx} ${ring.cy})`}>
                  <defs>
                    <radialGradient id={gradId}>
                      <stop offset="0%" stopColor="var(--guest-new-glow-core)" stopOpacity="0.92" />
                      <stop offset="55%" stopColor="var(--guest-new-glow-mid)" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="var(--guest-new-glow-mid)" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <circle className="guest-new-halo" cx="0" cy="0" r={ring.r + 7} fill={`url(#${gradId})`} />
                  <g className="guest-new-ring">
                    <circle
                      cx="0"
                      cy="0"
                      r={ring.r}
                      fill="none"
                      stroke="var(--guest-new-ring)"
                      strokeWidth="2.2"
                      strokeDasharray="6.5 5.5"
                      strokeLinecap="round"
                    />
                  </g>
                  <circle className="guest-new-sparkle-1" cx={(ring.r * 0.78).toFixed(1)} cy={(-ring.r * 0.72).toFixed(1)} r="3.1" fill="var(--guest-new-sparkle)" />
                  <circle className="guest-new-sparkle-2" cx={(-ring.r * 0.85).toFixed(1)} cy={(ring.r * 0.45).toFixed(1)} r="2.6" fill="var(--guest-new-sparkle)" />
                  <circle className="guest-new-sparkle-3" cx={(-ring.r * 0.62).toFixed(1)} cy={(-ring.r * 0.78).toFixed(1)} r="2.2" fill="var(--guest-new-sparkle)" />
                </g>
              )}
              <g data-play="guest">
                <Guest kind={item.kind} rare={Boolean(item.usesRare)} />
              </g>
            </svg>
          </div>
        )
      })}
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
