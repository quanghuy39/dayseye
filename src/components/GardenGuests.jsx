// Khách ghé vườn và đom đóm trong khu vườn ở trang chủ.
// File này chỉ vẽ hình. Chỗ đậu do guests.js tính, việc bay do guestFlight.js lo.
import { useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react'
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

// Đom đóm buổi tối: mỗi con tự do uốn lượn khắp khu vườn theo đường cong mượt,
// đổi nhịp sáng tối riêng, dùng id gradient riêng (useId) và overflow-hidden để
// không bị dính hình hay xung đột gradient khi trượt giữa Trang chủ và Khu vườn.
export function Fireflies({ isPhone }) {
  const count = isPhone ? 9 : 15
  const glowId = useId()
  const svgRef = useRef(null)
  const itemRefs = useRef([])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const minXPct = isPhone ? 0.06 : 0.25 // chừa phần sidebar bên trái trên desktop
    const maxXPct = isPhone ? 0.94 : 0.96
    const minYPct = 0.08
    const maxYPct = 0.88

    let width = svg.clientWidth || window.innerWidth
    let height = svg.clientHeight || window.innerHeight

    // Khởi tạo trạng thái bay độc lập cho từng con đom đóm.
    const bugs = Array.from({ length: count }, (_, i) => {
      const startX = width * (minXPct + ((i * 0.37 + Math.random() * 0.15) % 1) * (maxXPct - minXPct))
      const startY = height * (minYPct + ((i * 0.53 + Math.random() * 0.15) % 1) * (maxYPct - minYPct))
      return {
        x: startX,
        y: startY,
        angle: Math.random() * Math.PI * 2,
        turn: (Math.random() - 0.5) * 0.8,
        turnTimer: 0.8 + Math.random() * 2.2,
        baseSpeed: 14 + Math.random() * 18, // px/giây, chậm rãi tự nhiên
        speedPhase: Math.random() * Math.PI * 2,
        glowSpeed: 1.3 + Math.random() * 1.4,
        glowPhase: Math.random() * Math.PI * 2,
      }
    })

    function paint(timeSec) {
      for (let i = 0; i < bugs.length; i++) {
        const el = itemRefs.current[i]
        if (!el) continue
        const b = bugs[i]
        const glow = reducedMotion ? 0.72 : 0.14 + 0.86 * (0.5 + 0.5 * Math.sin(timeSec * b.glowSpeed + b.glowPhase))
        const scale = reducedMotion ? 1 : 0.82 + 0.32 * glow
        el.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) scale(${scale.toFixed(2)})`)
        el.setAttribute('opacity', glow.toFixed(2))
      }
    }

    paint(0)
    if (reducedMotion) return

    const ro = new ResizeObserver(() => {
      const nextW = svg.clientWidth
      const nextH = svg.clientHeight
      if (nextW > 0 && nextH > 0) {
        const sx = nextW / Math.max(1, width)
        const sy = nextH / Math.max(1, height)
        for (const b of bugs) {
          b.x *= sx
          b.y *= sy
        }
        width = nextW
        height = nextH
      }
    })
    ro.observe(svg)

    let frameId = 0
    let lastTime = performance.now()

    function tick(now) {
      frameId = requestAnimationFrame(tick)
      // Dừng cập nhật khi ẩn tab hoặc khi cảnh đang bị tạm dừng (ở phía bên kia panorama).
      if (document.hidden || svg.closest('[data-scene-paused="true"]')) {
        lastTime = now
        return
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      const timeSec = now / 1000

      const minX = width * minXPct
      const maxX = width * maxXPct
      const minY = height * minYPct
      const maxY = height * maxYPct
      const pad = 28

      for (const b of bugs) {
        b.turnTimer -= dt
        if (b.turnTimer <= 0) {
          // Chọn góc rẽ mới mềm mại để đom đóm lượn vòng tự do khắp vườn.
          b.turn = (Math.random() - 0.5) * 1.4
          b.turnTimer = 1.0 + Math.random() * 2.4
        }
        b.angle += b.turn * dt

        // Gần mép khung thì nhẹ nhàng hướng mũi bay quay vào giữa vườn.
        if (b.x < minX + pad || b.x > maxX - pad || b.y < minY + pad || b.y > maxY - pad) {
          const cx = (minX + maxX) * 0.5
          const cy = (minY + maxY) * 0.5
          const toCenter = Math.atan2(cy - b.y, cx - b.x)
          let diff = toCenter - b.angle
          while (diff > Math.PI) diff -= Math.PI * 2
          while (diff < -Math.PI) diff += Math.PI * 2
          b.angle += diff * Math.min(1, dt * 2.2)
        }

        // Tốc độ nhịp nhàng: lúc lướt nhẹ, lúc chậm lơ lửng.
        const speed = b.baseSpeed * (0.65 + 0.45 * Math.sin(timeSec * 0.9 + b.speedPhase))
        b.x = Math.max(minX, Math.min(maxX, b.x + Math.cos(b.angle) * speed * dt))
        b.y = Math.max(minY, Math.min(maxY, b.y + Math.sin(b.angle) * speed * dt))
      }

      paint(timeSec)
    }

    frameId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frameId)
      ro.disconnect()
    }
  }, [count, isPhone])

  return (
    <svg
      ref={svgRef}
      className="fireflies-layer pointer-events-none absolute inset-0 size-full overflow-hidden"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0.2" stopColor="#ffe08a" stopOpacity="0.65" />
          <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: count }, (_, index) => (
        <g
          key={index}
          ref={(el) => {
            itemRefs.current[index] = el
          }}
          opacity="0"
        >
          <circle cx="0" cy="0" r="12" fill={`url(#${glowId})`} />
          <circle cx="0" cy="0" r="2.6" fill="#fff3b8" />
        </g>
      ))}
    </svg>
  )
}
