// Kéo thả con vật trong Khu vườn lớn (chỉ ban ngày) để thả gần nhau và diễn cảnh cặp ngay lập tức.
// Bao gồm các hàm thuần (được kiểm tra bằng npm test) và hàm gắn sự kiện attachAnimalDrag.
import { filterRabbitPointsNearBench, isInsidePondWater, isPerchOccluded, segmentHitsPond } from './bigGarden.js'
import { isMotionReduced } from './scenePlay.js'

const FLYING_KINDS = new Set(['butterfly', 'bee', 'bird'])
const ORBIT_KINDS = new Set(['butterfly', 'bee'])
const MOUSE_DISTANCE = 6
const FINGER_DISTANCE = 10

// Kiểm tra con vật đang rảnh có đang đứng đợi con đang bị kéo trong khoảng gấp đôi bán kính ghép (140 * k) không.
export function isWaitingForDraggedActor(actor, dragged, k = 1) {
  if (!actor || !dragged || actor.id === dragged.id) return false
  if (actor.m || actor.scr || actor.dragging) return false
  return Math.hypot(actor.x - dragged.x, actor.y - dragged.y) <= 140 * k
}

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

// Kiểm tra tọa độ trên bãi cỏ có hợp lệ (trong màn hình, tránh ao, tránh nhà kính).
export function isValidGroundSpot(x, y, layout) {
  const { sidebarWidth = 0, V = layout.width - sidebarWidth, horizon = 0, groundHeight = layout.height, k = 1, house, pond, progress } = layout
  const minX = sidebarWidth + 28 * k
  const maxX = sidebarWidth + V - 28 * k
  const minY = horizon + 64 * k
  const maxY = groundHeight * 0.955
  if (x < minX || x > maxX || y < minY || y > maxY) return false
  if (progress?.hasPond && pond && isInsidePondWater(x, y, pond, 1.24)) return false
  if (house && Math.abs(x - house.x) < 190 * k && y < house.y + 16 * k) return false
  return true
}

// Kiểm tra tọa độ trên bãi cỏ có hợp lệ cho thỏ hay không (thêm tránh đè lên con khác).
export function isValidRabbitSpot(x, y, layout, occupied = [], minDist = 24) {
  if (!isValidGroundSpot(x, y, layout)) return false
  return occupied.every((pt) => Math.hypot(pt.x - x, pt.y - y) >= minDist)
}

// Tìm chỗ diễn cảnh cặp gần (x, y) nhất mà CẢ HAI vị trí đứng (cx - gap, cy) và (cx + gap, cy) đều hợp lệ.
// Nếu có ốc sên thì giữ ốc sên trên đường bò và chọn chỗ cho con kia đứng bên cạnh không rơi vào ao/nhà kính.
export function findValidPairStage(x, y, gap, layout, { anchorSnail = null } = {}) {
  const { sidebarWidth = 0, V = layout.width - sidebarWidth, k = 1, snailBounds } = layout
  const clamp = (val, lo, hi) => Math.max(lo, Math.min(hi, val))

  if (anchorSnail && snailBounds) {
    const sx = clamp(anchorSnail.x, snailBounds.minX, snailBounds.maxX)
    const sy = snailBounds.y
    const rightX = sx + gap * 2
    const leftX = sx - gap * 2
    if (isValidGroundSpot(rightX, sy, layout)) {
      return { cx: sx + gap, cy: sy, a: { x: sx, y: sy }, b: { x: rightX, y: sy } }
    }
    if (isValidGroundSpot(leftX, sy, layout)) {
      return { cx: sx - gap, cy: sy, a: { x: sx, y: sy }, b: { x: leftX, y: sy } }
    }
    const safeX = clamp(sx + gap, sidebarWidth + 28 * k, sidebarWidth + V - 28 * k)
    return { cx: sx, cy: sy, a: { x: sx, y: sy }, b: { x: safeX, y: sy } }
  }

  const cx0 = clamp(x, sidebarWidth + 28 * k + gap, sidebarWidth + V - 28 * k - gap)
  const cy0 = clamp(y, layout.horizon + 64 * k, layout.groundHeight * 0.955)
  const bothOk = (cx, cy) => isValidGroundSpot(cx - gap, cy, layout) && isValidGroundSpot(cx + gap, cy, layout)
  if (bothOk(cx0, cy0)) {
    return { cx: cx0, cy: cy0, a: { x: cx0 - gap, y: cy0 }, b: { x: cx0 + gap, y: cy0 } }
  }
  for (let d = 12; d <= 560; d += 12) {
    for (let i = 0; i < 24; i++) {
      const ang = (i * Math.PI) / 12
      const qx = cx0 + Math.cos(ang) * d
      const qy = cy0 + Math.sin(ang) * d
      if (bothOk(qx, qy)) {
        return { cx: qx, cy: qy, a: { x: qx - gap, y: qy }, b: { x: qx + gap, y: qy } }
      }
    }
  }
  const fb = layout.rabbitAt?.[0] ?? { x: layout.P(0.2), y: layout.groundHeight * 0.84 }
  return { cx: fb.x, cy: fb.y, a: { x: fb.x - gap * 0.5, y: fb.y }, b: { x: fb.x + gap * 0.5, y: fb.y } }
}

// Tính vị trí hợp lệ gần nhất khi thả con vật ở chỗ không có bạn chơi.
export function getValidDropPoint(kind, x, y, layout, { occupied = [], allowSeat = true, benchPt = null, seatPt = null } = {}) {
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

  // Bướm, ong, chim: tìm điểm đậu trống gần chỗ thả nhất (ghế xích đu 'seat' cũng so khoảng cách ngang hàng).
  const currentSeat = seatPt ?? (layout.swingPivot ? { x: layout.swingPivot.x, y: layout.swingPivot.y + layout.swingPivot.length - 2 } : null)
  const rawSource = kind === 'bird' ? layout.birdAt : kind === 'bee' ? layout.beeAt : layout.butterflyAt
  const unoccluded =
    benchPt && (kind === 'bee' || kind === 'butterfly')
      ? (rawSource ?? []).filter((pt) => {
          const own = pt === 'seat' ? 'swing' : pt?.owner
          if (!own || (!own.startsWith('prop:') && !own.startsWith('tuft:'))) return true
          return !isPerchOccluded(pt, layout, benchPt)
        })
      : rawSource ?? []
  const source = unoccluded.length > 0 ? unoccluded : rawSource ?? []
  const minDist = Math.max(26, 52 * k)
  const candidates = (source ?? []).filter((pt) => {
    if (pt === 'seat') return Boolean(currentSeat) && allowSeat && !occupied.some((o) => o === 'seat')
    return occupied.every((o) => o === 'seat' || Math.hypot(pt.x - o.x, pt.y - o.y) >= minDist)
  })
  if (candidates.length > 0) {
    const coordsOf = (pt) => (pt === 'seat' ? currentSeat : pt)
    candidates.sort((p1, p2) => {
      const c1 = coordsOf(p1)
      const c2 = coordsOf(p2)
      return Math.hypot(c1.x - x, c1.y - y) - Math.hypot(c2.x - x, c2.y - y)
    })
    return candidates[0]
  }
  const first = (source ?? []).find((pt) => pt !== 'seat')
  if (first) return first
  const safe = layout.rabbitAt?.[0]
  return safe ?? { x: clamp(x, sidebarWidth + 28 * k, sidebarWidth + V - 28 * k), y: clamp(y, horizon + 40 * k, groundHeight * 0.85), owner: 'ground' }
}

// Chọn hướng và độ dài bước nhảy cho cảnh chim đậu trên lưng thỏ sao cho không vào ao, không vào nhà kính, không ra ngoài màn hình.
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
      if (!isValidGroundSpot(x1, y0, layout)) continue
      if (progress?.hasPond && pond && segmentHitsPond({ x: x0, y: y0 }, { x: x1, y: y0 }, pond, 1.12)) continue
      return { x: x1, y: y0, dir }
    }
  }
  // Nếu cả hai hướng ngang đều sát ao/nhà kính thì đứng nhún tại chỗ chứ không nhảy xuống nước.
  return { x: Math.max(minX, Math.min(maxX, x0)), y: y0, dir: x0 > sidebarWidth + V * 0.5 ? -1 : 1 }
}

// Gắn tương tác kéo thả con vật lên SVG Khu vườn lớn.
// Chuột: kéo > 6px. Cảm ứng: giữ yên 300ms rồi kéo (vuốt nhanh vẫn lướt cảnh).
export function attachAnimalDrag({ svg, view, layout, isNight, isPanning, viewportWidth, motion, onDragged }) {
  if (!svg || !view || !motion || isNight) return () => {}

  let drag = null
  let suppressClick = false
  let lastPartnerId = null
  let edgeRaf = 0

  const stopEdgeScroll = () => {
    if (edgeRaf) {
      cancelAnimationFrame(edgeRaf)
      edgeRaf = 0
    }
  }

  const getSvgCoords = (clientX, clientY) => {
    const rect = svg.getBoundingClientRect()
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  const applyDragPosition = (actor) => {
    if (!drag || !actor) return
    const pt = getSvgCoords(drag.clientX, drag.clientY)
    const nx = pt.x + drag.offsetX
    const ny = pt.y + drag.offsetY
    if (Math.abs(nx - actor.x) > 0.5) actor.dir = nx >= actor.x ? 1 : -1
    actor.x = nx
    actor.y = ny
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

  const tickEdgeScroll = () => {
    edgeRaf = 0
    if (!drag?.active || !isPanning || document.hidden) return
    let step = 0
    if (drag.clientX > viewportWidth - 46) step = 7
    else if (drag.clientX < 46) step = -7
    if (step === 0) return

    const prev = view.scrollLeft
    view.scrollLeft += step
    const actor = motion.getActor(drag.id)
    if (actor) applyDragPosition(actor)
    if (view.scrollLeft !== prev) {
      edgeRaf = requestAnimationFrame(tickEdgeScroll)
    }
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
    stopEdgeScroll()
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
    const actor = motion.getActor(id)
    if (!actor) return
    const downPt = getSvgCoords(event.clientX, event.clientY)
    drag = {
      id,
      pointerId: event.pointerId,
      isMouse: event.pointerType === 'mouse',
      startX: event.clientX,
      startY: event.clientY,
      clientX: event.clientX,
      clientY: event.clientY,
      offsetX: actor.x - downPt.x,
      offsetY: actor.y - downPt.y,
      active: false,
      timer: 0,
      origX: actor.x,
      origY: actor.y,
    }
    if (!drag.isMouse) drag.timer = setTimeout(beginDrag, 300)
  }

  const onMove = (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    drag.clientX = event.clientX
    drag.clientY = event.clientY
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.active) {
      if (Math.hypot(dx, dy) <= (drag.isMouse ? MOUSE_DISTANCE : FINGER_DISTANCE)) return
      if (drag.isMouse) {
        beginDrag()
      } else {
        clearTimeout(drag.timer)
        drag = null
        return
      }
    }
    if (!drag) return
    const actor = motion.getActor(drag.id)
    if (!actor) return
    applyDragPosition(actor)
    if (isPanning && (drag.clientX > viewportWidth - 46 || drag.clientX < 46)) {
      if (!edgeRaf) edgeRaf = requestAnimationFrame(tickEdgeScroll)
    } else {
      stopEdgeScroll()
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
