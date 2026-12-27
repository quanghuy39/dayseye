// Bộ diễn cảnh ghép cặp con vật ở khu vườn "Tháng này" (trang chủ).
// Chỉ diễn khi người dùng kéo thả hai con lại gần nhau, không có lịch tự diễn.
import { pickDragSceneType } from './animalDrag.js'
import { isMotionReduced } from './scenePlay.js'

export const HOME_PAIR_RADIUS = 70
export const PHONE_GUEST_SCALE = 0.68
const GROUND_ONLY = new Set(['bird', 'snail', 'rabbit'])
const FLYING_KINDS = new Set(['butterfly', 'bee', 'bird'])
const SNAIL_RANGE = 14
const HEART_PATH = '<path d="M0 8C-16 -4 -8 -16 0 -7C8 -16 16 -4 0 8z" fill="#f3829b"/>'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

export function getHomePairRadius(isPhone = false) {
  return isPhone ? HOME_PAIR_RADIUS * PHONE_GUEST_SCALE : HOME_PAIR_RADIUS
}

// Kiểm tra con vật đang rảnh có đang đứng đợi con đang bị kéo trong khoảng gấp đôi bán kính ghép không.
export function isWaitingForDragged(guest, dragged, isPhone = false) {
  if (!guest || !dragged || guest === dragged) return false
  if (guest.path || guest.dragging || guest.inScene) return false
  return Math.hypot(guest.x - dragged.x, guest.y - dragged.y) <= getHomePairRadius(isPhone) * 2
}

// Tìm con vật đang rảnh gần điểm (x, y) nhất trong bán kính ghép cặp.
export function findNearestHomePartner(dragged, guests, x, y, isPhone = false) {
  if (!dragged || !guests) return null
  const radius = getHomePairRadius(isPhone)
  let best = null
  let bestDist = radius

  for (const guest of guests) {
    if (!guest || guest === dragged) continue
    if (guest.path || guest.dragging || guest.inScene) continue
    const dist = Math.hypot(guest.x - x, guest.y - y)
    if (dist <= bestDist) {
      bestDist = dist
      best = guest
    }
  }
  return best
}

function pickClosest(list, x, y) {
  let best = null
  let bestDist = Infinity
  for (const spot of list) {
    const dist = Math.hypot(spot.x - x, spot.y - y)
    if (dist < bestDist) {
      bestDist = dist
      best = spot
    }
  }
  return best
}

// Chọn chỗ đậu gần chỗ thả nhất mà chưa bị con khác giữ.
// Bướm và ong ưu tiên hoa, nụ, cây lá, mầm trước; hết chỗ cây mới tới đất.
// Chim, thỏ, ốc sên chỉ đậu ở khoảng trống trên đất.
export function pickNearestDropSpot(kind, x, y, spots, takenKeys = []) {
  if (!spots || spots.length === 0) return null
  const free = spots.filter((spot) => !takenKeys.includes(spot.key))
  if (free.length === 0) return null

  const ground = free.filter((spot) => spot.type === 'ground')
  if (GROUND_ONLY.has(kind)) return pickClosest(ground, x, y)

  const plants = free.filter((spot) => spot.type !== 'ground')
  if (plants.length > 0) return pickClosest(plants, x, y)
  return pickClosest(ground, x, y)
}

function nearestGroundSpot(x, y, spots) {
  const ground = (spots ?? []).filter((spot) => spot.type === 'ground')
  if (ground.length === 0) return spots?.[0] ?? null
  return pickClosest(ground, x, y)
}

// Tính vị trí diễn cảnh cặp ở "Tháng này", tránh bay lên che câu hỏi và nút.
export function pickHomePairStage(
  sceneType,
  x,
  y,
  spots,
  { isPhone = false, gardenWidth = 1000, gardenHeight = 320, minX = null, maxX = null, anchorSnailSpot = null, takenKeys = [] } = {},
) {
  const list = spots ?? []
  const spotXs = list.map((spot) => spot.x)
  const fallbackMinX = spotXs.length > 0 ? Math.min(...spotXs) : isPhone ? 36 : 300
  const fallbackMaxX = spotXs.length > 0 ? Math.max(...spotXs) : gardenWidth - 40
  const safeMinX = minX ?? Math.max(isPhone ? 36 : 300, fallbackMinX)
  const safeMaxX = maxX ?? Math.min(gardenWidth - (isPhone ? 36 : 48), Math.max(safeMinX + 40, fallbackMaxX))

  if (sceneType === 'orbit') {
    const radius = isPhone ? 24 : 34
    const padX = radius * 1.4
    const lowX = safeMinX + padX
    const highX = Math.max(lowX, safeMaxX - padX)
    const minY = isPhone ? 58 : 76
    const maxY = Math.max(minY, gardenHeight - 24)
    return {
      cx: clamp(x, lowX, highX),
      cy: clamp(y, minY, maxY),
      radius,
    }
  }

  if (sceneType === 'bf-snail') {
    const spot = anchorSnailSpot ?? nearestGroundSpot(x, y, list)
    return spot ? { spot, x: spot.x, y: spot.y } : null
  }

  if (sceneType === 'bird-rabbit') {
    const startSpot = nearestGroundSpot(x, y, list)
    if (!startSpot) return null
    const others = list.filter((spot) => spot.type === 'ground' && spot.key !== startSpot.key)
    const freeOthers = others.filter((spot) => !takenKeys.includes(spot.key))
    const pool = freeOthers.length > 0 ? freeOthers : others

    const sameRow = pool.filter((spot) => {
      const dist = Math.hypot(spot.x - startSpot.x, spot.y - startSpot.y)
      return Math.abs(spot.y - startSpot.y) <= 40 && dist >= 40 && dist <= 220
    })
    let hopSpot = sameRow.length > 0 ? pickClosest(sameRow, startSpot.x, startSpot.y) : null
    if (!hopSpot) {
      const nearby = pool.filter((spot) => Math.hypot(spot.x - startSpot.x, spot.y - startSpot.y) <= 240)
      hopSpot = nearby.length > 0 ? pickClosest(nearby, startSpot.x, startSpot.y) : null
    }
    return { startSpot, hopSpot }
  }

  if (sceneType === 'rabbit-nose') {
    const spot = anchorSnailSpot ?? nearestGroundSpot(x, y, list)
    if (!spot) return null
    const gap = isPhone ? 12 : 17
    return {
      spot,
      cx: spot.x,
      cy: spot.y,
      a: { x: spot.x - gap, y: spot.y },
      b: { x: spot.x + gap, y: spot.y },
    }
  }

  // friendly
  const spot = anchorSnailSpot ?? nearestGroundSpot(x, y, list)
  if (!spot) return null
  const gap = isPhone ? 14 : 20
  return {
    spot,
    cx: spot.x,
    cy: spot.y,
    a: { x: spot.x - gap, y: spot.y },
    b: { x: spot.x + gap, y: spot.y },
  }
}

export function createHomePairScenes({
  area,
  garden,
  getSpots,
  getGuests,
  getIsNight,
  getIsPhone,
  show,
  land,
  moveTo,
  dropSnailTo,
  pickSpotFor,
  ensureRun,
}) {
  let active = null // { type, guests, phase, elapsed, timers, hearts, data }
  let destroyed = false

  function showHeart(x, y) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '-16 -16 32 32')
    svg.setAttribute('width', '28')
    svg.setAttribute('height', '28')
    svg.setAttribute('class', 'guest-pair-heart')
    svg.setAttribute('data-pair-heart', '1')
    svg.style.left = `${x - 14}px`
    svg.style.top = `${y - 14}px`
    svg.innerHTML = HEART_PATH
    garden.append(svg)
    const anim = svg.animate(
      [
        { transform: 'scale(0.3)', opacity: 1 },
        { transform: 'translateY(-26px) scale(1.1)', opacity: 1, offset: 0.6 },
        { transform: 'translateY(-54px)', opacity: 0 },
      ],
      { duration: 1500, easing: 'ease-out', fill: 'forwards' },
    )
    active?.hearts.add(svg)
    const remove = () => {
      active?.hearts.delete(svg)
      svg.remove()
    }
    anim.onfinish = remove
    anim.oncancel = remove
    setTimeout(remove, 1650)
  }

  function later(fn, ms) {
    const id = setTimeout(() => {
      if (!active) return
      active.timers.delete(id)
      if (!destroyed && active) fn()
    }, ms)
    active?.timers.add(id)
    return id
  }

  function finishGuest(guest, { preferredSpot = null, snap = false } = {}) {
    if (!guest) return
    guest.inScene = false
    guest.sceneFlying = false
    guest.path = null
    guest.hideUntil = 0

    const spot = preferredSpot ?? pickSpotFor(guest)
    if (!spot) {
      show(guest)
      return
    }
    if (snap || destroyed || isMotionReduced() || getIsNight()) {
      guest.spot = spot
      land(guest)
      return
    }
    if (guest.kind === 'snail') {
      dropSnailTo(guest, spot)
    } else {
      moveTo(guest, spot)
    }
  }

  function clearActiveState(current) {
    for (const id of current.timers) clearTimeout(id)
    current.timers.clear()
    for (const svg of current.hearts) svg.remove()
    current.hearts.clear()
  }

  function finishScene({ preferredSpots = new Map(), skipGuest = null, snap = false } = {}) {
    if (!active) return
    const current = active
    active = null
    clearActiveState(current)
    // Giữ trước các chỗ đậu cố định (ví dụ thỏ trong bird-rabbit, ốc sên trong bf-snail)
    // để con còn lại không chọn trùng cùng một khoảng trống trên đất.
    for (const [guest, spot] of preferredSpots) {
      if (guest !== skipGuest && spot) guest.spot = spot
    }
    for (const guest of current.guests) {
      if (guest === skipGuest) {
        guest.inScene = false
        guest.sceneFlying = false
        guest.path = null
        guest.hideUntil = 0
        continue
      }
      finishGuest(guest, { preferredSpot: preferredSpots.get(guest) ?? null, snap })
    }
  }

  function moveInScene(guest, targetX, targetY, onDone, { snailDrop = false } = {}) {
    if (!active || !guest) return
    const dist = Math.hypot(targetX - guest.x, targetY - guest.y)
    guest.side = targetX < guest.x ? -1 : targetX > guest.x ? 1 : guest.side
    if (dist <= 2) {
      guest.x = targetX
      guest.y = targetY
      guest.path = null
      show(guest)
      onDone?.()
      return
    }
    if (guest.kind === 'snail') {
      guest.path = {
        from: { x: guest.x, y: guest.y },
        to: { x: targetX, y: targetY },
        sceneOnly: true,
        start: performance.now(),
        time: snailDrop ? clamp(dist * 2.2, 220, 480) : clamp(dist * 14, 550, 1400),
        onDone,
      }
    } else if (guest.kind === 'rabbit') {
      guest.path = {
        from: { x: guest.x, y: guest.y },
        to: { x: targetX, y: targetY },
        sceneOnly: true,
        start: performance.now(),
        time: clamp(dist * 6.5, 450, 1100),
        hops: Math.max(2, Math.min(4, Math.round(dist / 65))),
        onDone,
      }
    } else {
      guest.path = {
        from: { x: guest.x, y: guest.y },
        to: { x: targetX, y: targetY },
        sceneOnly: true,
        top: { x: (guest.x + targetX) / 2, y: Math.max(24, Math.min(guest.y, targetY) - 24 - dist * 0.1) },
        start: performance.now(),
        time: clamp(dist * (guest.kind === 'bee' ? 5 : 6.5), 420, 1100),
        onDone,
      }
    }
    show(guest)
    ensureRun()
  }

  function stepMove(guest, now) {
    const path = guest.path
    if (!path || !path.sceneOnly) return false
    const part = Math.min(1, (now - path.start) / path.time)
    if (part >= 1) {
      guest.x = path.to.x
      guest.y = path.to.y
      guest.path = null
      show(guest)
      path.onDone?.()
      return false
    }
    if (guest.kind === 'snail') {
      guest.x = path.from.x + (path.to.x - path.from.x) * part
      guest.y = path.from.y + (path.to.y - path.from.y) * part
      show(guest, 0)
      return true
    }
    if (guest.kind === 'rabbit') {
      guest.x = path.from.x + (path.to.x - path.from.x) * part
      const baseY = path.from.y + (path.to.y - path.from.y) * part
      guest.y = baseY - Math.abs(Math.sin(part * path.hops * Math.PI)) * 14
      show(guest, 0)
      return true
    }
    const t = part < 0.5 ? 2 * part * part : 1 - 2 * (1 - part) ** 2
    const curve = (axis) => (1 - t) ** 2 * path.from[axis] + 2 * (1 - t) * t * path.top[axis] + t * t * path.to[axis]
    guest.x = curve('x')
    guest.y = curve('y')
    show(guest, 0)
    return true
  }

  function bothReady(fn) {
    let count = 0
    return () => {
      if (!active) return
      count += 1
      if (count === 2) fn()
    }
  }

  function getTakenKeys(exclude) {
    return getGuests()
      .filter((guest) => !exclude.includes(guest) && guest.spot)
      .map((guest) => guest.spot.key)
  }

  function start(a, b, dropX, dropY) {
    if (destroyed || getIsNight() || isMotionReduced() || !a || !b) return false
    finishScene({ snap: false })

    const spots = getSpots()
    if (!spots || spots.length === 0) return false
    const isPhone = getIsPhone()
    const scale = isPhone ? PHONE_GUEST_SCALE : 1
    const sceneType = pickDragSceneType(a.kind, b.kind)
    const takenKeys = getTakenKeys([a, b])

    const anchorSnail = [a, b].find((guest) => guest.kind === 'snail')
    const anchorSnailSpot =
      anchorSnail && sceneType !== 'orbit'
        ? pickNearestDropSpot('snail', anchorSnail.x, anchorSnail.y, spots, takenKeys)
        : null

    const stage = pickHomePairStage(sceneType, dropX, dropY, spots, {
      isPhone,
      gardenWidth: garden.clientWidth || 1000,
      gardenHeight: garden.clientHeight || 320,
      anchorSnailSpot,
      takenKeys,
    })
    if (!stage) return false

    active = {
      type: sceneType,
      guests: [a, b],
      phase: 'approach',
      elapsed: 0,
      timers: new Set(),
      hearts: new Set(),
      data: { stage, scale },
    }
    for (const guest of [a, b]) {
      guest.inScene = true
      guest.sceneFlying = false
      guest.path = null
      guest.hideUntil = 0
      guest.spot = null
      if (FLYING_KINDS.has(guest.kind)) guest.sceneFlying = true
      show(guest)
    }

    if (sceneType === 'orbit') {
      const { cx, cy, radius } = stage
      const beginOrbit = bothReady(() => {
        if (!active) return
        active.phase = 'orbit'
        active.elapsed = 0
        a.sceneFlying = true
        b.sceneFlying = true
        show(a)
        show(b)
        ensureRun()
      })
      moveInScene(a, cx + radius * 1.3, cy, beginOrbit)
      moveInScene(b, cx - radius * 1.3, cy, beginOrbit)
      return true
    }

    if (sceneType === 'bf-snail') {
      const bf = a.kind === 'butterfly' ? a : b
      const snail = a.kind === 'snail' ? a : b
      const { spot } = stage
      const beginRide = bothReady(() => {
        if (!active) return
        active.phase = 'bf-snail'
        active.elapsed = 0
        active.data.bf = bf
        active.data.snail = snail
        active.data.spot = spot
        active.data.dir = snail.side || 1
        bf.sceneFlying = false
        area.append(snail.el, bf.el)
        show(snail)
        show(bf)
        ensureRun()
      })
      snail.sceneFlying = false
      moveInScene(snail, spot.x, spot.y, beginRide, { snailDrop: Math.abs(snail.y - spot.y) > 4 })
      moveInScene(bf, spot.x, spot.y - 26 * scale, beginRide)
      return true
    }

    if (sceneType === 'bird-rabbit') {
      const bird = a.kind === 'bird' ? a : b
      const rabbit = a.kind === 'rabbit' ? a : b
      const { startSpot, hopSpot } = stage
      const dir = hopSpot ? (hopSpot.x < startSpot.x ? -1 : 1) : 1
      const beginHop = bothReady(() => {
        if (!active) return
        active.phase = hopSpot ? 'bird-rabbit-hop' : 'bird-rabbit-bounce'
        active.elapsed = 0
        active.data.bird = bird
        active.data.rabbit = rabbit
        active.data.startSpot = startSpot
        active.data.hopSpot = hopSpot
        active.data.dir = dir
        rabbit.side = dir
        bird.side = dir
        bird.sceneFlying = false
        area.append(rabbit.el, bird.el)
        show(rabbit)
        show(bird)
        ensureRun()
      })
      moveInScene(rabbit, startSpot.x, startSpot.y, beginHop)
      moveInScene(bird, startSpot.x - 8 * scale * dir, startSpot.y - 24 * scale, beginHop)
      return true
    }

    if (sceneType === 'rabbit-nose') {
      const beginNose = bothReady(() => {
        if (!active) return
        active.phase = 'hold'
        a.side = 1
        b.side = -1
        show(a)
        show(b)
        for (const guest of [a, b]) {
          guest.el.querySelector('.guest-body')?.animate(
            [{ transform: 'none' }, { transform: 'rotate(9deg) translateX(3px)' }, { transform: 'none' }],
            { duration: 360, iterations: 3 },
          )
        }
        later(() => {
          showHeart((a.x + b.x) / 2, Math.min(a.y, b.y) - 44 * scale)
          later(() => finishScene(), 900)
        }, 1100)
      })
      moveInScene(a, stage.a.x, stage.a.y, beginNose)
      moveInScene(b, stage.b.x, stage.b.y, beginNose)
      return true
    }

    // friendly: đứng cạnh nhau, quay mặt vào nhau, nhún nhẹ (ốc sên không nhảy lên)
    const beginGreet = bothReady(() => {
      if (!active) return
      active.phase = 'hold'
      a.side = a.x <= b.x ? 1 : -1
      b.side = -a.side
      a.sceneFlying = false
      b.sceneFlying = false
      show(a)
      show(b)
      for (const guest of [a, b]) {
        const frames =
          guest.kind === 'snail'
            ? [{ transform: 'none' }, { transform: 'rotate(6deg)' }, { transform: 'none' }]
            : [{ transform: 'none' }, { transform: 'translateY(-7px)' }, { transform: 'none' }]
        guest.el.querySelector('.guest-body')?.animate(frames, { duration: 360, iterations: 3 })
      }
      later(() => {
        showHeart((a.x + b.x) / 2, Math.min(a.y, b.y) - 44 * scale)
        later(() => finishScene(), 900)
      }, 1150)
    })
    moveInScene(a, stage.a.x, stage.a.y, beginGreet, { snailDrop: a.kind === 'snail' && Math.abs(a.y - stage.a.y) > 4 })
    moveInScene(b, stage.b.x, stage.b.y, beginGreet, { snailDrop: b.kind === 'snail' && Math.abs(b.y - stage.b.y) > 4 })
    return true
  }

  function tick(now, dt) {
    if (!active) return false
    const current = active

    if (current.phase === 'approach') {
      let moving = false
      for (const guest of current.guests) {
        if (stepMove(guest, now)) moving = true
      }
      return moving
    }

    if (current.phase === 'orbit') {
      current.elapsed += dt
      const t = current.elapsed
      const { cx, cy, radius } = current.data.stage
      const [a, b] = current.guests
      const pairs = [
        [a, 0],
        [b, Math.PI],
      ]
      for (const [guest, phase] of pairs) {
        const w = phase + t * 2.7
        const r = radius * (1 + 0.18 * Math.sin(t * 1.7))
        const nx = cx + Math.cos(w) * r * 1.25
        guest.side = nx >= guest.x ? 1 : -1
        guest.x = nx
        guest.y = cy + Math.sin(w) * r * 0.72
        show(guest)
      }
      if (t >= 5) {
        showHeart(cx, cy - radius * 0.9 - 14)
        current.phase = 'hold'
        later(() => finishScene(), 900)
        return false
      }
      return true
    }

    if (current.phase === 'bf-snail') {
      current.elapsed += dt
      const { bf, snail, spot, scale } = current.data
      snail.x += current.data.dir * 9 * dt
      if (snail.x > spot.x + SNAIL_RANGE) {
        snail.x = spot.x + SNAIL_RANGE
        current.data.dir = -1
      } else if (snail.x < spot.x - SNAIL_RANGE) {
        snail.x = spot.x - SNAIL_RANGE
        current.data.dir = 1
      }
      snail.y = spot.y
      snail.side = current.data.dir
      bf.side = current.data.dir
      bf.x = snail.x - 1 * scale * snail.side
      bf.y = snail.y - 26 * scale
      show(snail)
      show(bf)
      if (current.elapsed >= 5) {
        showHeart(bf.x, bf.y - 26 * scale)
        current.phase = 'hold'
        const keep = new Map([[snail, spot]])
        later(() => finishScene({ preferredSpots: keep }), 900)
        return false
      }
      return true
    }

    if (current.phase === 'bird-rabbit-hop') {
      current.elapsed += dt
      const duration = 1.8
      const { bird, rabbit, startSpot, hopSpot, dir, scale } = current.data
      const h = Math.min(1, current.elapsed / duration)
      rabbit.x = startSpot.x + (hopSpot.x - startSpot.x) * h
      const baseY = startSpot.y + (hopSpot.y - startSpot.y) * h
      rabbit.y = baseY - (h < 1 ? Math.abs(Math.sin(h * Math.PI * 3)) * 12 : 0)
      rabbit.side = dir
      bird.side = dir
      bird.x = rabbit.x - 8 * scale * dir
      bird.y = rabbit.y - 24 * scale
      show(rabbit)
      show(bird)
      if (h >= 1) {
        rabbit.y = hopSpot.y
        bird.y = rabbit.y - 24 * scale
        show(rabbit)
        show(bird)
        showHeart(rabbit.x, rabbit.y - 54 * scale)
        current.phase = 'hold'
        const keep = new Map([[rabbit, hopSpot]])
        later(() => finishScene({ preferredSpots: keep }), 900)
        return false
      }
      return true
    }

    if (current.phase === 'bird-rabbit-bounce') {
      current.elapsed += dt
      const duration = 1.6
      const { bird, rabbit, startSpot, dir, scale } = current.data
      const h = Math.min(1, current.elapsed / duration)
      rabbit.x = startSpot.x
      rabbit.y = startSpot.y - (h < 1 ? Math.abs(Math.sin(h * Math.PI * 3)) * 10 : 0)
      rabbit.side = dir
      bird.side = dir
      bird.x = rabbit.x - 8 * scale * dir
      bird.y = rabbit.y - 24 * scale
      show(rabbit)
      show(bird)
      if (h >= 1) {
        rabbit.y = startSpot.y
        bird.y = rabbit.y - 24 * scale
        show(rabbit)
        show(bird)
        showHeart(rabbit.x, rabbit.y - 54 * scale)
        current.phase = 'hold'
        const keep = new Map([[rabbit, startSpot]])
        later(() => finishScene({ preferredSpots: keep }), 900)
        return false
      }
      return true
    }

    return false
  }

  return {
    start,
    tick,
    isActive: () => active !== null,
    stop: (opts = {}) => finishScene(opts),
    destroy() {
      destroyed = true
      finishScene({ snap: true })
    },
  }
}
