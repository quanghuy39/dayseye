// Chuyển động và tương tác cho Khu vườn lớn: xích đu, cối xay gió, bụi hoa, cây lớn rụng táo,
// ao sen gợn sóng và 5 nhân vật (chim đậu xích đu, thỏ ăn táo, bướm bay đi khi rung bụi, ốc sên rụt vỏ).
// Có hàm destroy() để dừng toàn bộ requestAnimationFrame / setTimeout khi rời cảnh hoặc ẩn tab.
import { createPairScenes } from './pairScenes.js'
import { isMotionReduced } from './scenePlay.js'
import { recordAppleDrop } from './tapCounter.js'

const SVG_NS = 'http://www.w3.org/2000/svg'
const pickOther = (list, current) => {
  if (list.length <= 1) return list[0]
  let chosen = list[Math.floor(Math.random() * list.length)]
  for (let i = 0; i < 6 && chosen === current; i++) {
    chosen = list[Math.floor(Math.random() * list.length)]
  }
  return chosen
}

export function createBigGardenMotion(svg, layout, { isNight, kinds = [], onAppleDrop } = {}) {
  const fxLayer = svg.querySelector('[data-fx]')
  const swingEl = svg.querySelector('[data-swing]')
  const bladesEl = svg.querySelector('[data-mill-blades]')
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

  const state = {
    sw: { a: 0, v: 0, held: false },
    mill: { a: 20, v: 22 },
    apples: [],
    actors: {}, // key = instanceId
  }
  let rafId = 0
  let timerId = 0
  let last = 0
  let destroyed = false
  const timers = new Set()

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
    actor.el.toggleAttribute('data-flying', Boolean(actor.m && !actor.m.hops))
    actor.el.toggleAttribute('data-asleep', isNight && !actor.m)
  }

  // Lọc bỏ các điểm quá gần vị trí hiện tại hoặc đích đến của bất kỳ con vật khác để không đậu chồng nhau.
  function pickFreePoint(list, current, selfId) {
    if (list.length === 0) return null
    const minDist = 52 * layout.k
    const others = Object.values(state.actors).filter((actor) => actor.id !== selfId)
    const isFree = (candidate) => {
      if (candidate === 'seat') return !others.some((other) => other.on === 'seat' || other.m?.to === 'seat')
      return !others.some((other) => {
        const ox = other.m?.to && other.m.to !== 'seat' ? other.m.to.x : other.x
        const oy = other.m?.to && other.m.to !== 'seat' ? other.m.to.y : other.y
        return Math.hypot(candidate.x - ox, candidate.y - oy) < minDist
      })
    }
    const free = list.filter((pt) => pt !== current && isFree(pt))
    if (free.length > 0) return free[Math.floor(Math.random() * free.length)]
    return pickOther(list, current)
  }

  // Khởi tạo vị trí nhân vật theo mã riêng: hai con cùng loài hay khác loài đều không chồng nhau.
  const placeInit = (kind, id) => {
    const pick = (list, fallback) => {
      if (!list || list.length === 0) return fallback
      return pickFreePoint(list, null, id) ?? list[0]
    }
    if (kind === 'bird') return pick(layout.birdAt, { x: layout.P(0.25), y: layout.height * 0.88 })
    if (kind === 'butterfly') {
      const preferred = layout.butterflyAt.length > 1 ? [layout.butterflyAt[1], ...layout.butterflyAt.filter((_, i) => i !== 1)] : layout.butterflyAt
      return pick(preferred, { x: layout.P(0.35), y: layout.height * 0.62 })
    }
    if (kind === 'bee') return pick(layout.beeAt, { x: layout.P(0.42), y: layout.height * 0.62 })
    if (kind === 'rabbit') return pick(layout.rabbitAt, { x: layout.P(0.2), y: layout.height * 0.84 })
    const { minX, maxX, y } = layout.snailBounds
    const existingSnails = Object.values(state.actors).filter((a) => a.kind === 'snail').length
    const spread = existingSnails === 0 ? 0.5 : existingSnails === 1 ? 0.22 : 0.78
    return { x: minX + (maxX - minX) * spread, y }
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
    const end = to === 'seat' ? getSeat() : to
    actor.m = { sx: actor.x, sy: actor.y, to, t: 0, dur, arc, hops, done }
    actor.on = null
    if (Math.abs(end.x - actor.x) > 3) actor.dir = end.x > actor.x ? 1 : -1
    place(actor)
    ensureLoop()
  }

  function isBusyInScene(actor) {
    return Boolean(actor?.m || actor?.scr || pairScenes?.isActorInScene(actor?.id))
  }

  function flit(actorOrId) {
    const actor = typeof actorOrId === 'string' ? state.actors[actorOrId] : actorOrId
    if (!actor || isBusyInScene(actor) || isNight) return
    const list = actor.kind === 'bee' ? layout.beeAt : layout.butterflyAt
    const target = pickFreePoint(list, actor.on, actor.id)
    if (target) moveActor(actor, target, actor.kind === 'bee' ? 1.5 : 2.1, 52 * layout.k)
  }

  function tapBird(actor) {
    if (!actor || actor.m) return
    if (isNight) {
      wobble(actor.el.querySelector('.guest-in'), 8, 420)
      return
    }
    if (actor.on === 'seat') state.sw.v -= 0.6
    const to = pickFreePoint(layout.birdAt, actor.on, actor.id)
    if (to) moveActor(actor, to, 1.4, 82 * layout.k)
    ensureLoop()
  }

  function eatApple() {
    const apple = state.apples[0]
    if (!apple || !apple.el?.isConnected || isNight) return
    const rabbit = Object.values(state.actors)
      .filter((a) => a.kind === 'rabbit' && !isBusyInScene(a))
      .sort((a, b) => Math.abs(a.x - apple.x) - Math.abs(b.x - apple.x))[0]
    if (!rabbit) return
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
        state.apples.push(apple)
        onAppleDrop?.()
        recordAppleDrop()
        later(eatApple, 1300)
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
    for (const actor of Object.values(state.actors)) {
      if (actor.kind === 'butterfly' && !isBusyInScene(actor) && !isNight) flit(actor)
    }
  }

  function hasSmoothWork() {
    if (bladesEl) return true
    if (swingEl && (state.sw.held || Math.abs(state.sw.a) > 0.008 || Math.abs(state.sw.v) > 0.02)) return true
    return Object.values(state.actors).some((actor) => Boolean(actor.m) || Boolean(actor.scr))
  }

  function stopLoop() {
    cancelAnimationFrame(rafId)
    clearTimeout(timerId)
    rafId = 0
    timerId = 0
    last = 0
  }

  function ensureLoop() {
    if (destroyed || document.hidden || isMotionReduced()) return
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
    for (const actor of Object.values(state.actors)) {
      if (actor.scr) continue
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
          actor.m = null
          actor.on = m.to
          if (m.to === 'seat') state.sw.v += 0.9 * actor.dir
          place(actor)
          m.done?.()
        }
      } else if (actor.on === 'seat') {
        const seat = getSeat()
        actor.x = seat.x
        actor.y = seat.y
        place(actor, 0, state.sw.a * 57.3)
      } else if (!isNight) {
        if (actor.kind === 'snail') {
          if (actor.hide > 0) {
            actor.hide -= dt
            if (actor.hide <= 0) actor.el.removeAttribute('data-hiding')
          } else {
            actor.x += actor.dir * 6 * dt
            if (actor.x > layout.snailBounds.maxX) actor.dir = -1
            if (actor.x < layout.snailBounds.minX) actor.dir = 1
            place(actor)
          }
        } else if (actor.kind === 'butterfly' || actor.kind === 'bee') {
          actor.rest -= dt
          if (actor.rest <= 0) {
            actor.rest = 5 + Math.random() * 4
            flit(actor)
          }
        }
      }
    }
  }

  function tick(now) {
    rafId = 0
    if (destroyed || document.hidden || isMotionReduced()) return
    const dt = Math.min(0.04, (now - (last || now)) / 1000)
    last = now

    if (swingEl && !state.sw.held) {
      state.sw.v += (-9.5 * Math.sin(state.sw.a) - 0.35 * state.sw.v) * dt
      state.sw.a += state.sw.v * dt
      swingEl.setAttribute('transform', `rotate(${state.sw.a * 57.3})`)
    } else if (swingEl) {
      swingEl.setAttribute('transform', `rotate(${state.sw.a * 57.3})`)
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
    if (destroyed || document.hidden || isMotionReduced() || isNight) return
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
    if (swingEl) swingEl.setAttribute('transform', `rotate(${angle * 57.3})`)
  }
  const onPointerUp = () => {
    if (!swingDrag) return
    state.sw.held = false
    if (Math.abs(state.sw.v) < 0.2 && Math.abs(state.sw.a) < 0.06) state.sw.v = 2.0
    state.sw.v = Math.max(-4, Math.min(4, state.sw.v))
    swingDrag = null
    ensureLoop()
  }

  const onClick = (event) => {
    if (isMotionReduced()) return
    const guestEl = event.target.closest('[data-big-guest]')
    if (guestEl) {
      const id = guestEl.dataset.bigGuest
      const actor = state.actors[id]
      if (!actor) return
      // Chạm vào con đang diễn cảnh cặp thì dừng cảnh cặp trước, rồi phản ứng bình thường.
      if (pairScenes?.isActorInScene(id)) {
        pairScenes.stop()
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
        const to = pickFreePoint(layout.rabbitAt, actor.on, actor.id)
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
    } else if (toy === 'jar') {
      wobble(toyEl, 4, 480)
      const pt = layout.scenery?.jar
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
      const pt = layout.scenery?.rainbow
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
      const pt = layout.scenery?.bench
      const rabbit = Object.values(state.actors).find((a) => a.kind === 'rabbit' && !isBusyInScene(a))
      if (!rabbit || isNight || !pt) {
        wobble(toyEl, 3, 420)
        return
      }
      const dist = Math.hypot(pt.x - rabbit.x, pt.y - rabbit.y)
      moveActor(rabbit, { x: pt.x, y: pt.y - 18 * pt.scale }, 0.5 + dist / 280, 26 * layout.k, Math.max(2, Math.round(dist / 70)), () => {
        addFx(
          rabbit.x,
          rabbit.y - 54 * layout.k,
          '<path d="M0 8C-16 -4 -8 -16 0 -7C8 -16 16 -4 0 8z" fill="#f3829b"/>',
          [{ transform: 'scale(0.3)', opacity: 1 }, { transform: 'translateY(-24px) scale(1.1)', opacity: 1, offset: 0.6 }, { transform: 'translateY(-48px)', opacity: 0 }],
          1400,
        )
      })
    } else if (toy === 'pinwheel') {
      const spin = toyEl.querySelector('.pw-spin')
      if (spin) {
        spin.classList.add('pw-quick')
        later(() => spin.classList.remove('pw-quick'), 2600)
      }
      const pt = layout.scenery?.pinwheel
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
      const pt = layout.scenery?.basket
      if (!pt || isNight || state.apples.length >= 2) return
      const dx = 52 * layout.k
      const apple = { x: pt.x + dx, y: pt.y + 10 }
      apple.el = addFx(
        pt.x + 16 * layout.k,
        pt.y - 22 * layout.k,
        '<circle r="8" fill="#d9745d"/><path d="M0 -7q1 -6 5 -7" stroke="#74443a" stroke-width="2" fill="none"/>',
        [
          { transform: 'none' },
          { transform: `translate(${dx * 0.5}px, ${26 * layout.k}px) rotate(160deg)`, offset: 0.55 },
          { transform: `translate(${dx - 16 * layout.k}px, ${22 * layout.k + 4}px) rotate(330deg)` },
        ],
        900,
        true,
      )
      if (apple.el) {
        state.apples.push(apple)
        later(eatApple, 1000)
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
    if (document.hidden) {
      pairScenes?.stop()
      stopLoop()
    } else {
      pairScenes?.start()
      ensureLoop()
    }
  }
  const onMotionChange = () => {
    if (isMotionReduced()) {
      pairScenes?.stop()
      stopLoop()
    } else {
      pairScenes?.start()
      ensureLoop()
    }
  }

  svg.addEventListener('touchstart', onTouchStart, { passive: false })
  svg.addEventListener('pointerdown', onPointerDown)
  svg.addEventListener('pointermove', onPointerMove)
  svg.addEventListener('pointerup', onPointerUp)
  svg.addEventListener('pointercancel', onPointerUp)
  svg.addEventListener('click', onClick)
  svg.addEventListener('pointerover', onPointerOver)
  document.addEventListener('visibilitychange', onVisibility)
  motionQuery.addEventListener('change', onMotionChange)

  pairScenes = createPairScenes({
    state,
    layout,
    isNight,
    actorsLayer: svg.querySelector('[data-actors]'),
    place,
    moveActor,
    flit,
    pickFreePoint,
    addFx,
    ensureLoop,
  })
  pairScenes.start()
  ensureLoop()

  return {
    syncActors,
    destroy() {
      destroyed = true
      pairScenes?.destroy()
      stopLoop()
      timers.forEach(clearTimeout)
      timers.clear()
      fxLayer?.replaceChildren()
      svg.removeEventListener('touchstart', onTouchStart)
      svg.removeEventListener('pointerdown', onPointerDown)
      svg.removeEventListener('pointermove', onPointerMove)
      svg.removeEventListener('pointerup', onPointerUp)
      svg.removeEventListener('pointercancel', onPointerUp)
      svg.removeEventListener('click', onClick)
      svg.removeEventListener('pointerover', onPointerOver)
      document.removeEventListener('visibilitychange', onVisibility)
      motionQuery.removeEventListener('change', onMotionChange)
    },
  }
}
