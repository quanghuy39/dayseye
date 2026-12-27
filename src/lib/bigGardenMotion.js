// Chuyển động và tương tác cho Khu vườn lớn: xích đu, cối xay gió, bụi hoa, cây lớn rụng táo,
// ao sen gợn sóng và 5 nhân vật (chim đậu xích đu, thỏ ăn táo, bướm bay đi khi rung bụi, ốc sên rụt vỏ).
// Có hàm destroy() để dừng toàn bộ requestAnimationFrame / setTimeout khi rời cảnh hoặc ẩn tab.
import { getValidDropPoint, isWaitingForDraggedActor } from './animalDrag.js'
import { filterRabbitPointsNearBench, getAppleRollTarget, getRabbitPath, isInsidePondWater, isPerchOccluded } from './bigGarden.js'
import { createPairScenes } from './pairScenes.js'
import { isMotionReduced } from './scenePlay.js'
import { recordAppleDrop } from './tapCounter.js'

const SVG_NS = 'http://www.w3.org/2000/svg'

// 5 loài côn trùng nhảy/bay ra từ bụi cỏ (lấy từ khu-vuon.html). Buổi tối chỉ có dế và ếch nhỏ.
const BUGS = {
  de: ['hop', '<path d="M-15 -5Q-13 -13 0 -13T15 -7Q14 -2 0 -2T-15 -5z" fill="#6d4430"/><circle cx="13" cy="-8" r="5.5" fill="#583424"/><path d="M-4 -8L-12 -19L-17 -1M2 -4L5 1M8 -4L11 1" stroke="#583424" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 -12Q24 -21 30 -20M15 -13Q20 -24 25 -26" stroke="#583424" stroke-width="1.3" fill="none"/><circle cx="15" cy="-9" r="1.5" fill="#fff6dd"/>'],
  chau: ['hop', '<path d="M-19 -7Q-9 -14 7 -13L16 -9Q15 -3 5 -3Q-9 -3 -19 -7z" fill="#8dbb45"/><path d="M-20 -8Q-5 -15 6 -12L-3 -6z" fill="#6f9c33"/><circle cx="14" cy="-10" r="5" fill="#9ccb52"/><path d="M-3 -7L-12 -22L-19 0M4 -4L7 1M10 -5L13 1" stroke="#5f8a2b" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 -14Q21 -22 27 -22" stroke="#5f8a2b" stroke-width="1.3" fill="none"/><circle cx="16" cy="-11" r="1.6" fill="#23211d"/>'],
  chuon: ['fly', '<g class="guest-wing" style="transform-box:fill-box;transform-origin:50% 100%"><ellipse cx="-5" cy="-22" rx="5" ry="15" transform="rotate(-24 -5 -10)" fill="#d9f1f4" opacity=".9"/><ellipse cx="6" cy="-22" rx="5" ry="15" transform="rotate(20 6 -10)" fill="#bfe3ea" opacity=".9"/></g><path d="M-26 -9L4 -10" stroke="#4aa3b8" stroke-width="4" stroke-linecap="round"/><path d="M-18 -11.5V-7M-10 -11.5V-7" stroke="#2f7f93" stroke-width="1.5"/><circle cx="8" cy="-10" r="5.5" fill="#e8705d"/><circle cx="10" cy="-11.5" r="1.5" fill="#23211d"/>'],
  ech: ['hop', '<path d="M-15 -1Q-18 -15 -3 -16Q12 -16 14 -6Q14 0 6 0H-12z" fill="#7db653"/><path d="M-2 -1Q4 -9 13 -5Q13 0 6 0z" fill="#e3efb9"/><path d="M-14 0Q-22 -9 -11 -11L-3 0zM6 0H13" fill="#669c3f" stroke="#669c3f" stroke-width="3" stroke-linecap="round"/><circle cx="5" cy="-17" r="4.5" fill="#7db653"/><circle cx="6" cy="-18" r="2.2" fill="#23211d"/><path d="M7 -10Q11 -9 13 -11" stroke="#23211d" stroke-width="1.3" fill="none" stroke-linecap="round"/>'],
  rua: ['fly', '<path d="M-11 -2A11 10 0 0 1 11 -2z" fill="#e5533c"/><circle cx="11" cy="-4" r="4" fill="#33241f"/><path d="M0 -12V-2" stroke="#33241f" stroke-width="1.5"/><circle cx="-5" cy="-6" r="1.9" fill="#33241f"/><circle cx="4" cy="-7" r="1.9" fill="#33241f"/><path d="M-6 -1V1M1 -1V1M7 -1V1" stroke="#33241f" stroke-width="1.6"/>'],
}

// Lấy tên đồ vật sở hữu điểm đậu (xích đu dùng chuỗi 'seat' nên quy về 'swing').
export function getPointOwner(pt) {
  if (pt === 'seat') return 'swing'
  return pt?.owner ?? null
}

export function createBigGardenMotion(svg, layout, { isNight, kinds = [], onAppleDrop, active = true } = {}) {
  const fxLayer = svg.querySelector('[data-fx]')
  const swingEl = svg.querySelector('[data-swing]')
  const bladesEl = svg.querySelector('[data-mill-blades]')
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

  const state = {
    sw: { a: 0, v: 0, held: false },
    mill: { a: 20, v: 22 },
    apples: [],
    actors: {}, // key = instanceId
    scenery: {}, // tọa độ mới nhất sau khi kéo thả cảnh vật
  }
  const tuftRest = {} // nghỉ 5 giây riêng cho từng bụi cỏ
  let lastBug = ''
  let rafId = 0
  let timerId = 0
  let last = 0
  let destroyed = false
  let isActive = Boolean(active)
  let listening = false
  const timers = new Set()

  const applySwingAngle = (angle) => {
    if (!swingEl) return
    const deg = angle * 57.3
    swingEl.querySelectorAll('[data-rope]').forEach((rope) => rope.setAttribute('transform', `rotate(${deg})`))
    const seatEl = swingEl.querySelector('[data-seat]')
    if (seatEl) {
      seatEl.setAttribute(
        'transform',
        `translate(${-Math.sin(angle) * 92} ${(Math.cos(angle) - 1) * 92}) rotate(${deg * 0.12} 0 92)`,
      )
    }
  }

  const getSceneryPoint = (key) => state.scenery[key] ?? layout.scenery?.[key] ?? null
  const updateSceneryPositions = (positions = {}) => {
    state.scenery = { ...positions }
  }

  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id)
      if (!destroyed) fn()
    }, ms)
    timers.add(id)
    return id
  }

  const getSeat = () => {
    const { x, y, length } = layout.swingPivot
    return { x: x - Math.sin(state.sw.a) * length, y: y + Math.cos(state.sw.a) * length - 2 }
  }

  function place(actor, up = 0, rot = 0) {
    actor.el.setAttribute('transform', `translate(${actor.x} ${actor.y - up}) rotate(${rot}) scale(${actor.dir} 1)`)
    const canFly = actor.kind === 'butterfly' || actor.kind === 'bee' || actor.kind === 'bird'
    actor.el.toggleAttribute('data-flying', canFly && Boolean((actor.m && !actor.m.hops) || actor.scr?.flying))
    actor.el.toggleAttribute('data-asleep', isNight && !actor.m)
  }

  // Lọc bỏ các điểm quá gần vị trí hiện tại hoặc đích đến của bất kỳ con vật khác để không đậu chồng nhau.
  // Hết chỗ trống thì trả về null (không chọn đè lên chỗ của con khác).
  function pickFreePoint(list, current, selfId, { excludeOwner = null, allowSeat = true } = {}) {
    if (!list || list.length === 0) return null
    const minDist = Math.max(26, 52 * layout.k)
    const others = Object.values(state.actors).filter((actor) => actor.id !== selfId)
    const isFree = (candidate) => {
      if (candidate === 'seat') {
        if (!allowSeat) return false
        return !others.some((other) => other.on === 'seat' || other.m?.to === 'seat')
      }
      return !others.some((other) => {
        const ox = other.m?.to && other.m.to !== 'seat' ? other.m.to.x : other.x
        const oy = other.m?.to && other.m.to !== 'seat' ? other.m.to.y : other.y
        return Math.hypot(candidate.x - ox, candidate.y - oy) < minDist
      })
    }
    const free = list.filter((pt) => {
      if (pt === current) return false
      if (excludeOwner && getPointOwner(pt) === excludeOwner) return false
      return isFree(pt)
    })
    if (free.length === 0) return null
    return free[Math.floor(Math.random() * free.length)]
  }

  // Khi mới vào vườn hoặc kết thúc cảnh cặp mà hết chỗ trống thì dịch lệch sang bên để không trùng con khác.
  function findNonOverlappingFallback(basePt, selfId) {
    if (!basePt || basePt === 'seat') return basePt
    const minDist = 28
    const others = Object.values(state.actors).filter((actor) => actor.id !== selfId)
    const minX = layout.sidebarWidth + 24 * layout.k
    const maxX = layout.sidebarWidth + layout.V - 24 * layout.k
    const offsets = [0, 36, -36, 72, -72, 108, -108, 144, -144]
    for (const dx of offsets) {
      const cx = Math.max(minX, Math.min(maxX, basePt.x + dx))
      const cy = basePt.y
      if (layout.progress?.hasPond && isInsidePondWater(cx, cy, layout.pond, 1.08)) continue
      const clear = others.every((other) => {
        const ox = other.m?.to && other.m.to !== 'seat' ? other.m.to.x : other.x
        const oy = other.m?.to && other.m.to !== 'seat' ? other.m.to.y : other.y
        return Math.hypot(cx - ox, cy - oy) >= minDist
      })
      if (clear) return { x: cx, y: cy, owner: basePt.owner ?? null }
    }
    return { x: Math.max(minX, Math.min(maxX, basePt.x + 32)), y: basePt.y, owner: basePt.owner ?? null }
  }

  // Dùng chung danh sách điểm đậu đã lọc (bỏ điểm sát ghế gỗ và nấm bị ghế che).
  const getRabbitSpots = () => filterRabbitPointsNearBench(layout.rabbitAt, state.scenery?.bench ?? null, layout.k)

  const filterBenchOccluded = (list) => {
    const benchPt = state.scenery?.bench ?? null
    if (!benchPt) return list
    const filtered = list.filter((pt) => {
      const own = getPointOwner(pt)
      if (!own || (!own.startsWith('prop:') && !own.startsWith('tuft:'))) return true
      return !isPerchOccluded(pt, layout, benchPt)
    })
    return filtered.length > 0 ? filtered : list
  }

  const getPointList = (kind) => {
    if (kind === 'bird') return layout.birdAt
    if (kind === 'bee') return filterBenchOccluded(layout.beeAt)
    if (kind === 'butterfly') return filterBenchOccluded(layout.butterflyAt)
    if (kind === 'rabbit') return getRabbitSpots()
    return []
  }

  // Khởi tạo vị trí nhân vật theo mã riêng: hai con cùng loài hay khác loài đều không chồng nhau.
  const placeInit = (kind, id) => {
    const pick = (list, fallback) => {
      if (!list || list.length === 0) return findNonOverlappingFallback(fallback, id)
      return pickFreePoint(list, null, id) ?? findNonOverlappingFallback(list[0], id)
    }
    if (kind === 'bird') return pick(getPointList('bird'), { x: layout.P(0.25), y: layout.groundHeight * 0.88, owner: 'ground' })
    if (kind === 'butterfly') {
      const list = getPointList('butterfly')
      const preferred = list.length > 1 ? [list[1], ...list.filter((_, i) => i !== 1)] : list
      return pick(preferred, { x: layout.P(0.35), y: layout.groundHeight * 0.62, owner: 'ground' })
    }
    if (kind === 'bee') return pick(getPointList('bee'), { x: layout.P(0.42), y: layout.groundHeight * 0.62, owner: 'ground' })
    if (kind === 'rabbit') return pick(getPointList('rabbit'), { x: layout.P(0.2), y: layout.groundHeight * 0.84, owner: 'ground' })
    const { minX, maxX, y } = layout.snailBounds
    const existingSnails = Object.values(state.actors).filter((a) => a.kind === 'snail').length
    const spread = existingSnails === 0 ? 0.5 : existingSnails === 1 ? 0.22 : 0.78
    return { x: minX + (maxX - minX) * spread, y, owner: 'ground' }
  }

  function addActor(id, kind) {
    if (state.actors[id]) return
    const el = svg.querySelector(`[data-big-guest="${id}"]`)
    if (!el) return
    const start = placeInit(kind, id)
    const pt = start === 'seat' ? getSeat() : start
    const actor = { id, kind, el, x: pt.x, y: pt.y, dir: 1, on: start, m: null, rest: 4 + Math.random() * 4, hide: 0 }
    state.actors[id] = actor
    place(actor)
  }

  function syncActors(animals = []) {
    const alive = new Set(animals.map((a) => a.instanceId))
    for (const id of Object.keys(state.actors)) {
      if (!alive.has(id)) delete state.actors[id]
    }
    for (const animal of animals) {
      const existing = state.actors[animal.instanceId]
      const el = svg.querySelector(`[data-big-guest="${animal.instanceId}"]`)
      if (!el) continue
      if (existing) {
        existing.el = el
        place(existing)
      } else {
        addActor(animal.instanceId, animal.kind)
      }
    }
    ensureLoop()
  }

  for (const kind of kinds) {
    addActor(kind, kind)
  }

  function addFx(x, y, markup, frames, ms, keep = false) {
    if (isMotionReduced() || !fxLayer) return null
    const g = document.createElementNS(SVG_NS, 'g')
    g.setAttribute('transform', `translate(${x} ${y})`)
    g.innerHTML = `<g>${markup}</g>`
    fxLayer.append(g)
    const anim = g.firstChild.animate(frames, { duration: ms, easing: 'ease-out', fill: 'forwards' })
    if (!keep) anim.onfinish = () => g.remove()
    return g
  }

  function wobble(el, deg = 5, ms = 500) {
    if (isMotionReduced() || !el) return
    el.style.transformBox = 'fill-box'
    el.style.transformOrigin = '50% 100%'
    el.animate(
      [{ transform: 'none' }, { transform: `rotate(${-deg}deg)` }, { transform: `rotate(${deg * 0.7}deg)` }, { transform: 'none' }],
      { duration: ms, easing: 'ease-in-out' },
    )
  }

  function moveActor(actor, to, dur, arc, hops = 0, done) {
    if (!actor || isMotionReduced()) return
    const path = actor.kind === 'rabbit' && to !== 'seat' ? getRabbitPath({ x: actor.x, y: actor.y }, to, layout) : [to]
    const totalDist = path.reduce((sum, pt, idx) => {
      const prev = idx === 0 ? { x: actor.x, y: actor.y } : path[idx - 1]
      const endPt = pt === 'seat' ? getSeat() : pt
      return sum + Math.hypot(endPt.x - prev.x, endPt.y - prev.y)
    }, 0)
    const first = path[0]
    const firstEnd = first === 'seat' ? getSeat() : first
    if (!firstEnd) return
    const firstDist = Math.hypot(firstEnd.x - actor.x, firstEnd.y - actor.y)
    const ratio = totalDist > 0 ? firstDist / totalDist : 1
    const firstDur = path.length > 1 ? Math.max(0.25, dur * ratio) : dur
    const firstHops = path.length > 1 && hops ? Math.max(1, Math.round(hops * ratio)) : hops
    actor.m = {
      sx: actor.x,
      sy: actor.y,
      to: first,
      t: 0,
      dur: firstDur,
      totalDur: dur,
      totalDist,
      totalHops: hops,
      arc,
      hops: firstHops,
      waypoints: path.slice(1),
      done,
    }
    actor.on = null
    if (Math.abs(firstEnd.x - actor.x) > 3) actor.dir = firstEnd.x > actor.x ? 1 : -1
    place(actor)
    ensureLoop()
  }

  function isBusyInScene(actor) {
    return Boolean(actor?.dragging || actor?.waiting || actor?.m || actor?.scr || pairScenes?.isActorInScene(actor?.id))
  }

  function flit(actorOrId) {
    const actor = typeof actorOrId === 'string' ? state.actors[actorOrId] : actorOrId
    if (!actor || isBusyInScene(actor) || isNight) return
    const target = pickFreePoint(getPointList(actor.kind), actor.on, actor.id)
    if (target) moveActor(actor, target, actor.kind === 'bee' ? 1.5 : 2.1, 52 * layout.k)
  }

  function isSwingBusy() {
    return state.sw.held || Math.abs(state.sw.a) > 0.12 || Math.abs(state.sw.v) > 0.35
  }

  // Đuổi mọi con đang ở trên (hoặc đang bay/nhảy tới) đồ vật có tên `owner` sang chỗ trống khác.
  // Chạy được cả buổi tối; tới nơi `place(actor)` tự gắn lại `data-asleep` để con vật ngủ tiếp.
  function scareFrom(owner) {
    if (!owner || isMotionReduced()) return
    for (const actor of Object.values(state.actors)) {
      if (actor.kind === 'snail' || actor.dragging || pairScenes?.isActorInScene(actor.id)) continue
      const onOwner = getPointOwner(actor.on)
      const toOwner = actor.m ? getPointOwner(actor.m.to) : null
      if (onOwner !== owner && toOwner !== owner) continue
      if (actor.benchTimer) {
        clearTimeout(actor.benchTimer)
        actor.benchTimer = 0
      }
      const list = getPointList(actor.kind)
      const target = pickFreePoint(list, actor.on, actor.id, {
        excludeOwner: owner,
        allowSeat: !isSwingBusy(),
      })
      if (!target) continue
      if (actor.kind === 'rabbit') {
        const dist = Math.hypot((target.x ?? actor.x) - actor.x, (target.y ?? actor.y) - actor.y)
        moveActor(actor, target, 0.55 + dist / 280, 26 * layout.k, Math.max(2, Math.round(dist / 70)))
      } else {
        moveActor(actor, target, actor.kind === 'bird' ? 1.15 : actor.kind === 'bee' ? 1.2 : 1.5, 58 * layout.k)
      }
    }
  }

  function tapBird(actor) {
    if (!actor || actor.m) return
    if (isNight) {
      wobble(actor.el.querySelector('.guest-in'), 8, 420)
      return
    }
    if (actor.on === 'seat') state.sw.v -= 0.6
    const to = pickFreePoint(layout.birdAt, actor.on, actor.id, { allowSeat: !isSwingBusy() })
    if (to) moveActor(actor, to, 1.4, 82 * layout.k)
    ensureLoop()
  }

  function releaseApple(rabbit) {
    if (!rabbit?.eatingApple) return
    const apple = rabbit.eatingApple
    rabbit.eatingApple = null
    if (state.apples.includes(apple)) {
      apple.eating = false
      scheduleAppleExpire(apple)
    }
  }

  function expireApple(apple) {
    if (!state.apples.includes(apple) || apple.eating) return
    if (!apple.el?.isConnected) {
      state.apples = state.apples.filter((item) => item !== apple)
      return
    }
    const fade = apple.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' })
    const remove = () => {
      if (apple.eating) return
      apple.el.remove()
      state.apples = state.apples.filter((item) => item !== apple)
    }
    fade.onfinish = remove
    later(remove, 550)
  }

  function scheduleAppleExpire(apple) {
    clearTimeout(apple.expireTimer)
    apple.expireTimer = later(() => expireApple(apple), 20_000)
  }

  function eatApple() {
    const apple = state.apples.find((item) => item.ready && !item.eating && item.el?.isConnected)
    if (!apple || isNight) return
    const rabbit = Object.values(state.actors)
      .filter((a) => a.kind === 'rabbit' && !isBusyInScene(a))
      .sort((a, b) => Math.abs(a.x - apple.x) - Math.abs(b.x - apple.x))[0]
    if (!rabbit) return
    apple.eating = true
    clearTimeout(apple.expireTimer)
    apple.expireTimer = 0
    rabbit.eatingApple = apple
    const side = rabbit.x < apple.x ? -1 : 1
    const dist = Math.abs(rabbit.x - apple.x)
    moveActor(
      rabbit,
      { x: apple.x + side * 26 * layout.k, y: apple.y + 4 },
      0.5 + dist / 210,
      26 * layout.k,
      Math.max(2, Math.round(dist / 70)),
      () => {
        rabbit.dir = -side
        place(rabbit)
        const inner = rabbit.el.querySelector('.guest-in')
        const chew = inner?.animate([{ transform: 'none' }, { transform: 'rotate(9deg)' }, { transform: 'none' }], {
          duration: 240,
          iterations: 3,
        })
        const finish = () => {
          rabbit.eatingApple = null
          clearTimeout(apple.expireTimer)
          apple.el.remove()
          state.apples = state.apples.filter((item) => item !== apple)
          addFx(
            rabbit.x,
            rabbit.y - 52 * layout.k,
            '<path d="M0 8C-16 -4 -8 -16 0 -7C8 -16 16 -4 0 8z" fill="#f3829b"/>',
            [{ transform: 'scale(0.3)', opacity: 1 }, { transform: 'translateY(-24px) scale(1.1)', opacity: 1, offset: 0.6 }, { transform: 'translateY(-48px)', opacity: 0 }],
            1400,
          )
          later(eatApple, 500)
        }
        if (chew) chew.onfinish = finish
        else finish()
      },
    )
  }

  function shakeTree(el) {
    wobble(el, 2.2, 680)
    state.sw.v += 0.7
    scareFrom('tree')
    scareFrom('swing')
    ensureLoop()
    const { x: tx, y: ty, scale: ts } = layout.tree
    for (let i = 0; i < 8; i++) {
      const lx = tx + (Math.random() - 0.5) * 160 * ts
      const ly = ty - (140 + Math.random() * 80) * ts
      const h = ty - ly + 8
      const z = i % 2 ? 1 : -1
      addFx(
        lx,
        ly,
        `<ellipse rx="8" ry="4" fill="${i % 2 ? 'var(--bg-tree-light)' : 'var(--bg-tree-dark)'}"/>`,
        [{ transform: 'none', opacity: 1 }, { transform: `translate(${20 * z}px, ${h * 0.5}px) rotate(${40 * z}deg)`, opacity: 1 }, { transform: `translate(${14 * z}px, ${h}px) rotate(${20 * z}deg)`, opacity: 0 }],
        2000 + i * 110,
      )
    }
    if (state.apples.length < 3 && !isNight) {
      const ax = tx + (Math.random() > 0.5 ? -1 : 0.35) * (40 + Math.random() * 30) * ts
      const ay = ty - 165 * ts
      const g = ty + 14 * ts - ay
      const z = ax < tx ? -1 : 1
      const apple = { x: ax + z * 34 * ts, y: ty + 14 * ts }
      apple.el = addFx(
        ax,
        ay,
        `<g transform="scale(${ts})"><circle r="8" fill="#d9745d"/><path d="M0 -7q1 -6 5 -7" stroke="#74443a" stroke-width="2" fill="none"/></g>`,
        [
          { transform: 'none', easing: 'ease-in' },
          { transform: `translate(0, ${g}px)`, offset: 0.45, easing: 'ease-out' },
          { transform: `translate(${z * 14 * ts}px, ${g - 22 * ts}px)`, offset: 0.65 },
          { transform: `translate(${z * 34 * ts}px, ${g}px)` },
        ],
        1200,
        true,
      )
      if (apple.el) {
        apple.ready = false
        apple.eating = false
        apple.expireTimer = 0
        state.apples.push(apple)
        onAppleDrop?.()
        recordAppleDrop()
        later(() => {
          apple.ready = true
          scheduleAppleExpire(apple)
          eatApple()
        }, 1250)
      }
    }
  }

  function rustleBush(el, strong) {
    wobble(el, strong ? 6 : 2.5, 480)
    if (!strong) return
    const rect = el.getBoundingClientRect()
    const svgRect = svg.getBoundingClientRect()
    const cx = rect.left - svgRect.left + rect.width / 2
    const cy = rect.top - svgRect.top + rect.height / 3
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI
      const d = 40 + Math.random() * 55
      const fill = ['#f3b8c6', '#fdbb2e', '#c6b5f5', '#f0957f', '#fffdf6'][i % 5]
      addFx(
        cx,
        cy,
        `<ellipse rx="5" ry="3" fill="${fill}"/>`,
        [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${-d * 0.7}px) rotate(140deg)`, opacity: 1, offset: 0.4 }, { transform: `translate(${Math.cos(a) * d * 1.2}px, 34px) rotate(320deg)`, opacity: 0 }],
        1400,
      )
    }
    const bushIdx = el.dataset.bushIndex
    if (bushIdx !== undefined) {
      scareFrom(`bush:${bushIdx}`)
    }
  }

  function hasSmoothWork() {
    if (bladesEl) return true
    if (swingEl && (state.sw.held || Math.abs(state.sw.a) > 0.008 || Math.abs(state.sw.v) > 0.02)) return true
    return Object.values(state.actors).some((actor) => Boolean(actor.m) || Boolean(actor.scr) || Boolean(actor.dragging))
  }

  function stopLoop() {
    cancelAnimationFrame(rafId)
    clearTimeout(timerId)
    rafId = 0
    timerId = 0
    last = 0
  }

  function ensureLoop() {
    if (destroyed || !isActive || document.hidden || isMotionReduced()) return
    if (hasSmoothWork()) {
      clearTimeout(timerId)
      timerId = 0
      if (!rafId) rafId = requestAnimationFrame(tick)
    } else if (!rafId && !timerId && !isNight && Object.keys(state.actors).length > 0) {
      timerId = setTimeout(tickSlow, 160)
    }
  }

  let pairScenes = null

  function updateActors(dt, now) {
    pairScenes?.tick(dt)
    const dragged = Object.values(state.actors).find((actor) => actor.dragging) ?? null
    for (const actor of Object.values(state.actors)) {
      const waiting = isWaitingForDraggedActor(actor, dragged, layout.k)
      actor.waiting = waiting
      if (actor.dragging || actor.scr) continue
      if (actor.m) {
        const m = actor.m
        m.t = Math.min(1, m.t + dt / m.dur)
        const end = m.to === 'seat' ? getSeat() : m.to
        const q = m.hops ? m.t : m.t * m.t * (3 - 2 * m.t)
        actor.x = m.sx + (end.x - m.sx) * q
        actor.y = m.sy + (end.y - m.sy) * q
        const up = m.hops
          ? Math.abs(Math.sin(q * Math.PI * m.hops)) * m.arc
          : Math.sin(q * Math.PI) * m.arc + Math.sin(now / 90) * (actor.kind === 'butterfly' ? 7 : 2)
        const rot = m.hops ? Math.cos(q * Math.PI * m.hops * 2) * -6 * actor.dir : 0
        place(actor, up, rot)
        if (m.t === 1) {
          if (m.waypoints && m.waypoints.length > 0) {
            const next = m.waypoints.shift()
            const nextEnd = next === 'seat' ? getSeat() : next
            const legDist = Math.hypot(nextEnd.x - actor.x, nextEnd.y - actor.y)
            const ratio = m.totalDist > 0 ? legDist / m.totalDist : 1
            m.sx = actor.x
            m.sy = actor.y
            m.to = next
            m.t = 0
            m.dur = Math.max(0.25, (m.totalDur ?? m.dur) * ratio)
            m.hops = m.totalHops ? Math.max(1, Math.round(m.totalHops * ratio)) : 0
            if (Math.abs(nextEnd.x - actor.x) > 3) actor.dir = nextEnd.x > actor.x ? 1 : -1
            place(actor)
          } else {
            actor.m = null
            actor.on = m.to
            if (m.to === 'seat') state.sw.v += 0.9 * actor.dir
            place(actor)
            m.done?.()
          }
        }
      } else if (actor.on === 'seat') {
        const seat = getSeat()
        actor.x = seat.x
        actor.y = seat.y
        // Chim đậu trên ghế chỉ nghiêng nhẹ theo ghế, không nghiêng theo dây xích đu.
        place(actor, 0, state.sw.a * 57.3 * 0.12)
      } else if (!isNight) {
        if (actor.kind === 'snail') {
          if (actor.hide > 0) {
            actor.hide -= dt
            if (actor.hide <= 0) actor.el.removeAttribute('data-hiding')
          } else if (!waiting) {
            // Đảm bảo ốc sên luôn nằm sát đường bò khi đã thả xong.
            actor.y = layout.snailBounds.y
            actor.x += actor.dir * 6 * dt
            if (actor.x > layout.snailBounds.maxX) actor.dir = -1
            if (actor.x < layout.snailBounds.minX) actor.dir = 1
            place(actor)
          }
        } else if (actor.kind === 'butterfly' || actor.kind === 'bee') {
          actor.rest = Math.max(0, actor.rest - dt)
          if (actor.rest <= 0 && !waiting) {
            actor.rest = 5 + Math.random() * 4
            flit(actor)
          }
        }
      }
    }
    if (!isNight && state.apples.some((a) => a.ready && !a.eating)) {
      eatApple()
    }
  }

  function tick(now) {
    rafId = 0
    if (destroyed || !isActive || document.hidden || isMotionReduced()) return
    const dt = Math.min(0.04, (now - (last || now)) / 1000)
    last = now

    if (swingEl && !state.sw.held) {
      state.sw.v += (-9.5 * Math.sin(state.sw.a) - 0.32 * state.sw.v) * dt
      state.sw.a += state.sw.v * dt
      applySwingAngle(state.sw.a)
    } else if (swingEl) {
      applySwingAngle(state.sw.a)
    }
    if (bladesEl) {
      state.mill.v += (22 - state.mill.v) * dt * 0.35
      state.mill.a += state.mill.v * dt
      bladesEl.setAttribute('transform', `rotate(${state.mill.a})`)
    }
    updateActors(dt, now)
    ensureLoop()
  }

  function tickSlow() {
    timerId = 0
    if (destroyed || !isActive || document.hidden || isMotionReduced() || isNight) return
    updateActors(0.16, performance.now())
    ensureLoop()
  }

  // Kéo xích đu bằng chuột hoặc ngón tay. Trên màn hình cảm ứng, ngăn khung cuộn ngang trôi theo.
  let swingDrag = null
  const onTouchStart = (event) => {
    if (event.target.closest?.('[data-swing]') && !isMotionReduced()) {
      event.preventDefault()
    }
  }
  const onPointerDown = (event) => {
    if (!event.target.closest('[data-swing]') || isMotionReduced()) return
    event.stopPropagation()
    scareFrom('swing')
    swingDrag = { t: performance.now(), pointerId: event.pointerId }
    state.sw.held = true
    svg.setPointerCapture?.(event.pointerId)
    ensureLoop()
  }
  const onPointerMove = (event) => {
    if (!swingDrag) return
    const rect = svg.getBoundingClientRect()
    const px = layout.swingPivot.x
    const py = layout.swingPivot.y
    const angle = Math.max(-1.05, Math.min(1.05, -Math.atan2(event.clientX - rect.left - px, Math.max(20, event.clientY - rect.top - py))))
    const now = performance.now()
    const dt = Math.max(0.008, (now - swingDrag.t) / 1000)
    state.sw.v = state.sw.v * 0.6 + ((angle - state.sw.a) / dt) * 0.4
    state.sw.a = angle
    swingDrag.t = now
    applySwingAngle(angle)
  }
  const onPointerUp = () => {
    if (!swingDrag) return
    state.sw.held = false
    if (Math.abs(state.sw.v) < 0.2 && Math.abs(state.sw.a) < 0.06) state.sw.v = 2.0
    state.sw.v = Math.max(-4, Math.min(4, state.sw.v))
    swingDrag = null
    ensureLoop()
  }

  function tapTuft(el) {
    wobble(el, 7, 420)
    if (isMotionReduced()) return
    const id = el.dataset.tuft
    scareFrom(`tuft:${id}`)
    const nowMs = performance.now()
    if ((tuftRest[id] ?? 0) > nowMs) return
    tuftRest[id] = nowMs + 5000

    const pool = (isNight ? ['de', 'ech'] : Object.keys(BUGS)).filter((k) => k !== lastBug)
    const chosen = pool[Math.floor(Math.random() * pool.length)]
    lastBug = chosen
    const [kind, markup] = BUGS[chosen]
    const x = Number(el.dataset.x)
    const y = Number(el.dataset.y)
    const dir = x > layout.sidebarWidth + layout.V * 0.5 ? -1 : 1
    const sc = layout.k * 1.15
    const d = (u, v) => `translate(${u * dir * layout.k}px, ${v * layout.k}px)`
    const frames = [{ transform: 'translate(0, 6px) scale(0.3)', opacity: 0, offset: 0 }]
    if (kind === 'hop') {
      frames.push(
        { transform: d(6, -14), opacity: 1, offset: 0.1 },
        { transform: d(18, 0), opacity: 1, offset: 0.2 },
        { transform: d(18, 0), opacity: 1, offset: 0.42 },
        { transform: d(46, -34), opacity: 1, offset: 0.52 },
        { transform: d(74, 0), opacity: 1, offset: 0.62 },
        { transform: d(74, 0), opacity: 1, offset: 0.72 },
        { transform: d(104, -30), opacity: 1, offset: 0.84 },
        { transform: d(134, 0), opacity: 0, offset: 1 },
      )
    } else {
      frames.push(
        { transform: d(8, -18), opacity: 1, offset: 0.14 },
        { transform: d(8, -18), opacity: 1, offset: 0.34 },
        { transform: d(60, -70), opacity: 1, offset: 0.6 },
        { transform: d(150, -150), opacity: 0, offset: 1 },
      )
    }
    addFx(
      x,
      y,
      `<g transform="scale(${dir * sc} ${sc})" class="${kind === 'fly' ? 'guest-flying' : ''}">${markup}</g>`,
      frames,
      2800,
    )
  }

  const onClick = (event) => {
    const tuftEl = event.target.closest('[data-tuft]')
    if (tuftEl) {
      tapTuft(tuftEl)
      return
    }
    if (isMotionReduced()) return
    const guestEl = event.target.closest('[data-big-guest]')
    if (guestEl) {
      const id = guestEl.dataset.bigGuest
      const actor = state.actors[id]
      if (!actor) return
      // Chạm vào con đang diễn cảnh cặp thì dừng cảnh cặp trước, rồi phản ứng bình thường.
      if (pairScenes?.isActorInScene(id)) {
        pairScenes.stop({ skipReturnId: id })
        pairScenes.start()
      }
      if (isNight) {
        wobble(actor.el.querySelector('.guest-in'), 8, 420)
        return
      }
      if (actor.kind === 'bird') tapBird(actor)
      else if (actor.kind === 'snail') {
        actor.hide = 2.2
        actor.el.setAttribute('data-hiding', '')
        wobble(actor.el.querySelector('.guest-in'), 7, 380)
        ensureLoop()
      } else if (actor.kind === 'rabbit' && !actor.m) {
        releaseApple(actor)
        if (actor.benchTimer) {
          clearTimeout(actor.benchTimer)
          actor.benchTimer = 0
        }
        const to = pickFreePoint(getRabbitSpots(), actor.on, actor.id)
        if (to) moveActor(actor, to, 1.25, 36 * layout.k, 3, eatApple)
      } else if (actor.kind === 'butterfly' || actor.kind === 'bee') {
        flit(actor)
      }
      return
    }
    const toyEl = event.target.closest('[data-toy]')
    if (!toyEl) return
    const toy = toyEl.dataset.toy
    if (toy === 'tree') shakeTree(toyEl)
    else if (toy === 'bush') rustleBush(toyEl, true)
    else if (toy === 'mill') {
      state.mill.v = Math.min(720, state.mill.v + 300)
      ensureLoop()
    } else if (toy === 'site') {
      wobble(toyEl, 1.2, 420)
    } else if (toy === 'jar') {
      wobble(toyEl, 4, 480)
      const pt = getSceneryPoint('jar')
      if (pt) {
        for (let i = 0; i < 9; i++) {
          const dx = (i - 4) * 13 * layout.k
          addFx(
            pt.x,
            pt.y - 42 * pt.scale,
            '<circle r="3.5" fill="#8fdde8"/>',
            [
              { transform: 'none', opacity: 1 },
              { transform: `translate(${dx * 0.6}px, ${-34 - Math.random() * 18}px)`, opacity: 1, offset: 0.4 },
              { transform: `translate(${dx}px, 22px)`, opacity: 0 },
            ],
            800,
          )
        }
      }
    } else if (toy === 'rainbow') {
      toyEl.animate([{ opacity: 0.5 }, { opacity: 0.95 }, { opacity: 0.5 }], { duration: 1600 })
      const pt = getSceneryPoint('rainbow')
      if (pt) {
        const w = 120 * pt.scale
        const h = 60 * pt.scale
        for (let i = 0; i < 10; i++) {
          const a = (Math.PI * (i + 0.5)) / 10
          addFx(
            pt.x - Math.cos(a) * w * 0.44,
            pt.y - Math.sin(a) * h * 0.88,
            '<path d="M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2z" fill="#fffdf6"/>',
            [
              { transform: 'scale(0)', opacity: 1 },
              { transform: 'scale(1.3)', opacity: 1, offset: 0.4 },
              { transform: 'scale(0) rotate(90deg)', opacity: 0 },
            ],
            900 + i * 90,
          )
        }
      }
    } else if (toy === 'bench') {
      const pt = getSceneryPoint('bench')
      if (!pt) {
        wobble(toyEl, 3, 420)
        return
      }
      const jumpDown = (rabbit) => {
        if (rabbit.benchTimer) {
          clearTimeout(rabbit.benchTimer)
          rabbit.benchTimer = 0
        }
        const spots = getRabbitSpots()
        const to = pickFreePoint(spots, rabbit.on, rabbit.id) ?? findNonOverlappingFallback(spots[0], rabbit.id)
        if (!to) return
        const dist = Math.hypot(to.x - rabbit.x, to.y - rabbit.y)
        moveActor(rabbit, to, 0.45 + dist / 280, 26 * layout.k, Math.max(2, Math.round(dist / 70)))
      }
      const sitter = Object.values(state.actors).find(
        (a) => a.kind === 'rabbit' && (getPointOwner(a.on) === 'bench' || (a.m && getPointOwner(a.m.to) === 'bench')),
      )
      if (sitter) {
        jumpDown(sitter)
        return
      }
      if (isNight) {
        wobble(toyEl, 3, 420)
        return
      }
      const rabbit = Object.values(state.actors)
        .filter((a) => a.kind === 'rabbit' && !isBusyInScene(a))
        .sort((a, b) => Math.hypot(a.x - pt.x, a.y - pt.y) - Math.hypot(b.x - pt.x, b.y - pt.y))[0]
      if (!rabbit) {
        wobble(toyEl, 3, 420)
        return
      }
      const seatTarget = { x: pt.x, y: pt.y - 18 * pt.scale, owner: 'bench' }
      const dist = Math.hypot(seatTarget.x - rabbit.x, seatTarget.y - rabbit.y)
      moveActor(rabbit, seatTarget, 0.5 + dist / 280, 26 * layout.k, Math.max(2, Math.round(dist / 70)), () => {
        addFx(
          rabbit.x,
          rabbit.y - 54 * layout.k,
          '<path d="M0 8C-16 -4 -8 -16 0 -7C8 -16 16 -4 0 8z" fill="#f3829b"/>',
          [{ transform: 'scale(0.3)', opacity: 1 }, { transform: 'translateY(-24px) scale(1.1)', opacity: 1, offset: 0.6 }, { transform: 'translateY(-48px)', opacity: 0 }],
          1400,
        )
        // Ngồi khoảng 8 giây rồi tự nhảy xuống một chỗ trống.
        rabbit.benchTimer = later(() => {
          rabbit.benchTimer = 0
          if (getPointOwner(rabbit.on) === 'bench' && !isBusyInScene(rabbit)) {
            jumpDown(rabbit)
          }
        }, 8000)
      })
    } else if (toy === 'pinwheel') {
      const spin = toyEl.querySelector('.pw-spin')
      if (spin) {
        spin.classList.add('pw-quick')
        later(() => spin.classList.remove('pw-quick'), 2600)
      }
      const pt = getSceneryPoint('pinwheel')
      if (pt) {
        for (let i = 0; i < 9; i++) {
          addFx(
            pt.x,
            pt.y - 48 * pt.scale,
            `<ellipse rx="5" ry="3" fill="${['#f3b8c6', '#fdbb2e', '#c6b5f5'][i % 3]}"/>`,
            [
              { transform: 'none', opacity: 1 },
              { transform: `translate(${-40 - i * 16}px, ${-30 + Math.random() * 50}px) rotate(200deg)`, opacity: 1, offset: 0.6 },
              { transform: `translate(${-90 - i * 20}px, ${10 + Math.random() * 50}px) rotate(420deg)`, opacity: 0 },
            ],
            1500 + i * 110,
          )
        }
      }
    } else if (toy === 'basket') {
      wobble(toyEl, 6, 480)
      const pt = getSceneryPoint('basket')
      if (!pt || isNight || state.apples.length >= 2) return
      const target = getAppleRollTarget(pt, layout)
      const startX = pt.x + target.dir * 16 * layout.k
      const dx = target.x - startX
      const dy = target.y - (pt.y - 22 * layout.k)
      const apple = { x: target.x, y: target.y }
      apple.el = addFx(
        startX,
        pt.y - 22 * layout.k,
        '<circle r="8" fill="#d9745d"/><path d="M0 -7q1 -6 5 -7" stroke="#74443a" stroke-width="2" fill="none"/>',
        [
          { transform: 'none' },
          { transform: `translate(${dx * 0.5}px, ${dy}px) rotate(${target.dir * 160}deg)`, offset: 0.55 },
          { transform: `translate(${dx}px, ${dy}px) rotate(${target.dir * 330}deg)` },
        ],
        900,
        true,
      )
      if (apple.el) {
        apple.ready = false
        apple.eating = false
        apple.expireTimer = 0
        state.apples.push(apple)
        later(() => {
          apple.ready = true
          scheduleAppleExpire(apple)
          eatApple()
        }, 950)
      }
    } else if (toy === 'balloon') {
      if (toyEl.dataset.up) return
      toyEl.dataset.up = '1'
      toyEl.animate(
        [
          { transform: 'none' },
          { transform: 'translate(26px, -46px)', offset: 0.45 },
          { transform: 'translate(26px, -46px)', offset: 0.6 },
          { transform: 'none' },
        ],
        { duration: 5200, easing: 'ease-in-out' },
      ).onfinish = () => {
        delete toyEl.dataset.up
      }
    }
  }

  const onPointerOver = (event) => {
    if (event.pointerType !== 'mouse' || isMotionReduced()) return
    const bush = event.target.closest?.('[data-toy="bush"]')
    if (bush && !bush.contains(event.relatedTarget)) rustleBush(bush, false)
  }

  const onVisibility = () => {
    if (!isActive) return
    if (document.hidden) {
      pairScenes?.stop({ snapToPerch: true })
      stopLoop()
    } else {
      pairScenes?.start()
      ensureLoop()
    }
  }
  const onMotionChange = () => {
    if (!isActive) return
    if (isMotionReduced()) {
      pairScenes?.stop({ snapToPerch: true })
      stopLoop()
    } else {
      pairScenes?.start()
      ensureLoop()
    }
  }

  function attachListeners() {
    if (listening) return
    listening = true
    svg.addEventListener('touchstart', onTouchStart, { passive: false })
    svg.addEventListener('pointerdown', onPointerDown)
    svg.addEventListener('pointermove', onPointerMove)
    svg.addEventListener('pointerup', onPointerUp)
    svg.addEventListener('pointercancel', onPointerUp)
    svg.addEventListener('click', onClick)
    svg.addEventListener('pointerover', onPointerOver)
    document.addEventListener('visibilitychange', onVisibility)
    motionQuery.addEventListener('change', onMotionChange)
  }

  function detachListeners() {
    if (!listening) return
    listening = false
    svg.removeEventListener('touchstart', onTouchStart)
    svg.removeEventListener('pointerdown', onPointerDown)
    svg.removeEventListener('pointermove', onPointerMove)
    svg.removeEventListener('pointerup', onPointerUp)
    svg.removeEventListener('pointercancel', onPointerUp)
    svg.removeEventListener('click', onClick)
    svg.removeEventListener('pointerover', onPointerOver)
    document.removeEventListener('visibilitychange', onVisibility)
    motionQuery.removeEventListener('change', onMotionChange)
  }

  pairScenes = createPairScenes({
    state,
    layout,
    isNight,
    actorsLayer: svg.querySelector('[data-actors]'),
    place,
    moveActor,
    flit,
    pickFreePoint,
    findNonOverlappingFallback,
    getPointList,
    addFx,
    ensureLoop,
  })

  if (isActive) {
    attachListeners()
    pairScenes.start()
    ensureLoop()
  }

  function setActive(next) {
    const shouldRun = Boolean(next)
    if (destroyed || shouldRun === isActive) return
    isActive = shouldRun
    if (!isActive) {
      swingDrag = null
      state.sw.held = false
      pairScenes?.stop({ snapToPerch: true })
      stopLoop()
      timers.forEach(clearTimeout)
      timers.clear()
      detachListeners()
      return
    }
    last = 0
    attachListeners()
    pairScenes?.start()
    ensureLoop()
  }

  function interruptForDrag(actorId) {
    const actor = state.actors[actorId]
    if (!actor) return
    releaseApple(actor)
    if (actor.benchTimer) {
      clearTimeout(actor.benchTimer)
      actor.benchTimer = 0
    }
    actor.m = null
    actor.scr = null
    actor.on = null
    actor.hide = 0
    actor.el?.removeAttribute('data-hiding')
    if (pairScenes?.isActorInScene(actorId)) {
      pairScenes.stop({ skipReturnId: actorId })
      pairScenes.start()
    }
  }

  function dropActorAlone(actor, x, y, { snap = false } = {}) {
    if (!actor) return
    actor.m = null
    actor.scr = null
    const occupied = Object.values(state.actors)
      .filter((other) => other.id !== actor.id)
      .map((other) => (other.on === 'seat' ? 'seat' : { x: other.x, y: other.y }))
    const target = getValidDropPoint(actor.kind, x, y, layout, {
      occupied,
      allowSeat: !isSwingBusy(),
      benchPt: state.scenery?.bench ?? null,
      seatPt: getSeat(),
    })
    if (actor.kind === 'snail') {
      const dist = Math.hypot(target.x - actor.x, target.y - actor.y)
      if (snap || isMotionReduced() || dist <= 4) {
        actor.x = target.x
        actor.y = target.y
        actor.on = target
        place(actor)
      } else {
        // Kéo ốc sên lên cao rồi thả thì rơi nhẹ xuống đường bò (bỏ qua hide tạm), không hiện đột ngột.
        actor.hide = 0
        actor.el?.removeAttribute('data-hiding')
        moveActor(actor, target, Math.max(0.22, Math.min(0.5, dist / 450)), 0, 0)
      }
      ensureLoop()
      return
    }
    if (actor.kind === 'rabbit') {
      if (snap || Math.hypot(target.x - actor.x, target.y - actor.y) < 10) {
        actor.x = target.x
        actor.y = target.y
        actor.on = target
        place(actor)
      } else {
        const dist = Math.hypot(target.x - actor.x, target.y - actor.y)
        moveActor(actor, target, 0.3 + dist / 300, 20 * layout.k, Math.max(1, Math.round(dist / 60)))
      }
      ensureLoop()
      return
    }
    if (snap || isMotionReduced()) {
      const pt = target === 'seat' ? getSeat() : target
      actor.x = pt.x
      actor.y = pt.y
      actor.on = target
      place(actor)
    } else {
      const end = target === 'seat' ? getSeat() : target
      const dist = Math.hypot(end.x - actor.x, end.y - actor.y)
      moveActor(actor, target, Math.max(0.45, Math.min(1.4, dist / 260)), 44 * layout.k, 0)
    }
    ensureLoop()
  }

  return {
    syncActors,
    updateSceneryPositions,
    scareFrom,
    getActor: (id) => state.actors[id] ?? null,
    getActors: () => Object.values(state.actors),
    placeActor: place,
    interruptForDrag,
    dropActorAlone,
    startDraggedPair: (a, b, x, y) => {
      for (const actor of [a, b]) {
        if (!actor) continue
        actor.m = null
        actor.scr = null
        releaseApple(actor)
        if (actor.benchTimer) {
          clearTimeout(actor.benchTimer)
          actor.benchTimer = 0
        }
      }
      pairScenes?.runManualPair(a, b, x, y)
    },
    setActive,
    destroy() {
      destroyed = true
      isActive = false
      pairScenes?.destroy()
      stopLoop()
      timers.forEach(clearTimeout)
      timers.clear()
      fxLayer?.replaceChildren()
      detachListeners()
    },
  }
}
