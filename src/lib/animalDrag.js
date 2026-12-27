// Kéo thả con vật trong Khu vườn lớn (chỉ ban ngày) để thả gần nhau và diễn cảnh cặp ngay lập tức.
// Bao gồm các hàm thuần (được kiểm tra bằng npm test) và hàm gắn sự kiện attachAnimalDrag.
import { filterRabbitPointsNearBench, isInsidePondWater, segmentHitsPond } from './bigGarden.js'
import { isMotionReduced } from './scenePlay.js'

const FLYING_KINDS = new Set(['butterfly', 'bee', 'bird'])
const ORBIT_KINDS = new Set(['butterfly', 'bee'])

// Tìm con vật đang rảnh gần điểm (x, y) nhất trong bán kính 70 * k.
export function findNearestPartner(draggedActor, actors, x, y, k = 1) {
  if (!draggedActor || !actors) return null
  const radius = 70 * k
  const list = Array.isArray(actors) ? actors : Object.values(actors)
  let best = null
  let bestDist = radius

  for (const actor of list) {
    if (!actor || actor.id === draggedActor.id) continue
    if (actor.m || actor.scr || actor.dragging) continue
    const dist = Math.hypot(actor.x - x, actor.y - y)
    if (dist <= bestDist) {
      bestDist = dist
      best = actor
    }
  }
  return best
}

// Chọn loại cảnh khi người dùng kéo hai con vật lại gần nhau.
// - Bướm/ong với nhau (cùng hoặc khác loài): 'orbit' (bay vòng quanh 5 giây)
// - Bướm + ốc sên: 'bf-snail'
// - Chim + thỏ: 'bird-rabbit'
// - Thỏ + thỏ: 'rabbit-nose' (chạm mũi, hiện trái tim, KHÔNG có táo rơi)
// - Mọi cặp khác: 'friendly' (đứng cạnh nhau, quay mặt vào nhau, nhún, hiện tim)
export function pickDragSceneType(kindA, kindB) {
  if (ORBIT_KINDS.has(kindA) && ORBIT_KINDS.has(kindB)) return 'orbit'
  const pair = [kindA, kindB].sort().join('+')
  if (pair === 'butterfly+snail') return 'bf-snail'
  if (pair === 'bird+rabbit') return 'bird-rabbit'
  if (pair === 'rabbit+rabbit') return 'rabbit-nose'
  return 'friendly'
}

// Kiểm tra tọa độ trên bãi cỏ có hợp lệ cho thỏ hay không (trong màn hình, tránh ao, tránh nhà kính).
export function isValidRabbitSpot(x, y, layout, occupied = [], minDist = 24) {
  const { sidebarWidth = 0, V = layout.width - sidebarWidth, horizon = 0, groundHeight = layout.height, k = 1, house, pond, progress } = layout
  const minX = sidebarWidth + 28 * k
  const maxX = sidebarWidth + V - 28 * k
  const minY = horizon + 64 * k
  const maxY = groundHeight * 0.955
  if (x < minX || x > maxX || y < minY || y > maxY) return false
  if (progress?.hasPond && pond && isInsidePondWater(x, y, pond, 1.08)) return false
  if (house && Math.abs(x - house.x) < 185 * k && y < house.y + 14 * k) return false
  return occupied.every((pt) => Math.hypot(pt.x - x, pt.y - y) >= minDist)
}

// Tính vị trí hợp lệ gần nhất khi thả con vật ở chỗ không có bạn chơi.
export function getValidDropPoint(kind, x, y, layout, { occupied = [], allowSeat = true, benchPt = null } = {}) {
  const { sidebarWidth = 0, V = layout.width - sidebarWidth, horizon = 0, groundHeight = layout.height, k = 1, snailBounds } = layout
  const clamp = (val, lo, hi) => Math.max(lo, Math.min(hi, val))

  if (kind === 'snail') {
    return {
      x: clamp(x, snailBounds.minX, snailBounds.maxX),
      y: snailBounds.y,
      owner: 'ground',
    }
  }

  if (kind === 'rabbit') {
    const cx = clamp(x, sidebarWidth + 28 * k, sidebarWidth + V - 28 * k)
    const cy = clamp(y, horizon + 64 * k, groundHeight * 0.955)
    if (isValidRabbitSpot(cx, cy, layout, occupied, 24)) {
      return { x: cx, y: cy, owner: 'ground' }
    }
    // Tìm vòng tròn nở dần điểm hợp lệ gần nhất (tránh ao, nhà kính, con khác).
    for (let d = 12; d <= 520; d += 12) {
      for (let a = 0; a < 24; a++) {
        const ang = (a * Math.PI) / 12
        const qx = cx + Math.cos(ang) * d
        const qy = cy + Math.sin(ang) * d
        if (isValidRabbitSpot(qx, qy, layout, occupied, 24)) {
          return { x: qx, y: qy, owner: 'ground' }
        }
      }
    }
    const fallbackList = filterRabbitPointsNearBench(layout.rabbitAt, benchPt, k)
    return fallbackList[0] ?? { x: cx, y: groundHeight * 0.85, owner: 'ground' }
  }

  // Bướm, ong, chim: tìm điểm đậu trống gần chỗ thả nhất.
  const source = kind === 'bird' ? layout.birdAt : kind === 'bee' ? layout.beeAt : layout.butterflyAt
  const minDist = Math.max(26, 52 * k)
  const candidates = (source ?? []).filter((pt) => {
    if (pt === 'seat') return allowSeat && !occupied.some((o) => o === 'seat')
    return occupied.every((o) => o === 'seat' || Math.hypot(pt.x - o.x, pt.y - o.y) >= minDist)
  })
  const realPts = candidates.filter((pt) => pt !== 'seat')
  if (realPts.length > 0) {
    realPts.sort((p1, p2) => Math.hypot(p1.x - x, p1.y - y) - Math.hypot(p2.x - x, p2.y - y))
    return realPts[0]
  }
  if (candidates.includes('seat')) return 'seat'
  const first = (source ?? []).find((pt) => pt !== 'seat')
  return first ?? { x: clamp(x, sidebarWidth + 28 * k, sidebarWidth + V - 28 * k), y: clamp(y, horizon + 40 * k, groundHeight * 0.85), owner: 'ground' }
}

// Chọn hướng và độ dài bước nhảy cho cảnh chim đậu trên lưng thỏ sao cho không vào ao, không ra ngoài màn hình.
export function getBirdRabbitHopTarget(x0, y0, layout) {
  const { sidebarWidth = 0, V = layout.width - sidebarWidth, k = 1, pond, progress } = layout
  const minX = sidebarWidth + 40 * k
  const maxX = sidebarWidth + V - 40 * k
  const distances = [150 * k, 115 * k, 80 * k, 48 * k, 28 * k]
  const dirs = x0 > sidebarWidth + V * 0.5 ? [-1, 1] : [1, -1]

  for (const dist of distances) {
    for (const dir of dirs) {
      const x1 = x0 + dir * dist
      if (x1 < minX || x1 > maxX) continue
      if (progress?.hasPond && pond && segmentHitsPond({ x: x0, y: y0 }, { x: x1, y: y0 }, pond, 1.08)) continue
      return { x: x1, y: y0, dir }
    }
  }
  // Nếu cả hai hướng ngang đều sát ao thì đứng nhún tại chỗ chứ không nhảy xuống nước.
  return { x: Math.max(minX, Math.min(maxX, x0)), y: y0, dir: x0 > sidebarWidth + V * 0.5 ? -1 : 1 }
}

// Gắn tương tác kéo thả con vật lên SVG Khu vườn lớn.
// Chuột: kéo > 6px. Cảm ứng: giữ yên 300ms rồi kéo (vuốt nhanh vẫn lướt cảnh).
export function attachAnimalDrag({ svg, view, layout, isNight, isPanning, viewportWidth, motion, onDragged }) {
  if (!svg || !view || !motion || isNight) return () => {}

  let drag = null
  let suppressClick = false
  let lastPartnerId = null

  const getSvgCoords = (clientX, clientY) => {
    const rect = svg.getBoundingClientRect()
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  const nudgePartner = (partner, draggedX) => {
    if (!partner?.el) return
    partner.dir = draggedX >= partner.x ? 1 : -1
    motion.placeActor?.(partner)
    partner.el.querySelector('.guest-in')?.animate(
      [{ transform: 'none' }, { transform: 'translateY(-6px) scale(1.06)' }, { transform: 'none' }],
      { duration: 300, easing: 'ease-out' },
    )
  }

  const beginDrag = () => {
    if (!drag || drag.active) return
    if (isMotionReduced()) {
      drag = null
      return
    }
    const actor = motion.getActor(drag.id)
    if (!actor) {
      drag = null
      return
    }
    drag.active = true
    drag.origX = actor.x
    drag.origY = actor.y
    actor.dragging = true
    motion.interruptForDrag(actor.id)
    document.documentElement.setAttribute('data-dragging', '')
    if (FLYING_KINDS.has(actor.kind)) actor.el?.setAttribute('data-flying', '')
    navigator.vibrate?.(10)
    onDragged?.()
  }

  const finishDrag = (cancelled = false) => {
    if (!drag) return
    clearTimeout(drag.timer)
    const current = drag
    drag = null
    lastPartnerId = null
    if (!current.active) return

    document.documentElement.removeAttribute('data-dragging')
    suppressClick = true
    setTimeout(() => {
      suppressClick = false
    }, 80)

    const actor = motion.getActor(current.id)
    if (!actor) return
    actor.dragging = false

    if (cancelled) {
      motion.dropActorAlone(actor, current.origX, current.origY, { snap: true })
      return
    }
    const partner = findNearestPartner(actor, motion.getActors(), actor.x, actor.y, layout.k)
    if (partner) {
      motion.startDraggedPair(actor, partner, actor.x, actor.y)
    } else {
      motion.dropActorAlone(actor, actor.x, actor.y)
    }
  }

  const onDown = (event) => {
    if (isMotionReduced() || event.button !== 0) return
    const el = event.target.closest?.('[data-big-guest]')
    if (!el) return
    const id = el.dataset.bigGuest
    if (!motion.getActor(id)) return
    drag = {
      id,
      pointerId: event.pointerId,
      isMouse: event.pointerType === 'mouse',
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      timer: 0,
      origX: 0,
      origY: 0,
    }
    if (!drag.isMouse) drag.timer = setTimeout(beginDrag, 300)
  }

  const onMove = (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.active) {
      if (Math.hypot(dx, dy) <= 6) return
      if (drag.isMouse) {
        beginDrag()
      } else {
        clearTimeout(drag.timer)
        drag = null
        return
      }
    }
    if (!drag) return
    if (isPanning) {
      if (event.clientX > viewportWidth - 46) view.scrollLeft += 9
      else if (event.clientX < 46) view.scrollLeft -= 9
    }
    const actor = motion.getActor(drag.id)
    if (!actor) return
    const pt = getSvgCoords(event.clientX, event.clientY)
    actor.dir = pt.x >= actor.x ? 1 : -1
    actor.x = pt.x
    actor.y = pt.y
    motion.placeActor?.(actor)
    if (FLYING_KINDS.has(actor.kind)) actor.el?.setAttribute('data-flying', '')

    const partner = findNearestPartner(actor, motion.getActors(), actor.x, actor.y, layout.k)
    if (partner && partner.id !== lastPartnerId) {
      lastPartnerId = partner.id
      nudgePartner(partner, actor.x)
    } else if (!partner) {
      lastPartnerId = null
    }
  }

  const onTouchMove = (event) => {
    if (drag?.active && event.cancelable) event.preventDefault()
  }

  const onUp = (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    finishDrag(false)
  }

  const onCancel = (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    finishDrag(true)
  }

  const onVisibility = () => {
    if (document.hidden && drag) finishDrag(true)
  }

  const onClickCapture = (event) => {
    if (!suppressClick) return
    suppressClick = false
    event.stopPropagation()
    event.preventDefault()
  }

  svg.addEventListener('pointerdown', onDown)
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onCancel)
  svg.addEventListener('touchmove', onTouchMove, { passive: false })
  svg.addEventListener('click', onClickCapture, true)
  document.addEventListener('visibilitychange', onVisibility)

  return () => {
    finishDrag(true)
    svg.removeEventListener('pointerdown', onDown)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onCancel)
    svg.removeEventListener('touchmove', onTouchMove)
    svg.removeEventListener('click', onClickCapture, true)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}
