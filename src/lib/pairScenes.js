// 4 cảnh cặp ở Khu vườn lớn (mục 2.21):
//   1. Bướm và ong bay vòng quanh nhau khoảng 5 giây.
//   2. Hai con thỏ chia nhau một quả táo (KHÔNG tính vào số táo rụng).
//   3. Bướm đậu trên vỏ ốc sên đang bò khoảng 7 giây.
//   4. Chim nhỏ đậu trên lưng thỏ đang nhảy một đoạn.
// Có hàm stop() / destroy() để khi bị dừng giữa chừng hai con trở về bình thường, không kẹt chỗ.
import { findValidPairStage, getBirdRabbitHopTarget, getValidDropPoint, pickDragSceneType } from './animalDrag.js'
import { isMotionReduced } from './scenePlay.js'

const FIRST_MIN_GAP_MS = 10_000
const FIRST_MAX_GAP_MS = 20_000
const MIN_GAP_MS = 60_000
const MAX_GAP_MS = 120_000

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)]

function findAvailablePairs(actors) {
  const list = Object.values(actors).filter((a) => !a.m && !a.scr && !a.dragging && !a.waiting)
  const byKind = (k) => list.filter((a) => a.kind === k)
  const butterflies = byKind('butterfly')
  const bees = byKind('bee')
  const rabbits = byKind('rabbit')
  const snails = byKind('snail')
  const birds = byKind('bird')

  const available = []
  if (butterflies.length >= 1 && bees.length >= 1) {
    available.push({ id: 'bf-bee', a: pickRandom(butterflies), b: pickRandom(bees) })
  }
  if (rabbits.length >= 2) {
    const shuffled = [...rabbits].sort(() => Math.random() - 0.5)
    available.push({ id: 'two-rabbits', a: shuffled[0], b: shuffled[1] })
  }
  if (butterflies.length >= 1 && snails.length >= 1) {
    available.push({ id: 'bf-snail', a: pickRandom(butterflies), b: pickRandom(snails) })
  }
  if (birds.length >= 1 && rabbits.length >= 1) {
    available.push({ id: 'bird-rabbit', a: pickRandom(birds), b: pickRandom(rabbits) })
  }
  return available
}

export function createPairScenes({
  state,
  layout,
  isNight,
  actorsLayer,
  place,
  moveActor,
  flit,
  pickFreePoint,
  findNonOverlappingFallback,
  getPointList,
  addFx,
  ensureLoop,
}) {
  let scheduleTimer = 0
  let lastPairId = ''
  let active = null // { id, actors: [a, b], timers: Set, tempEl }
  let stopped = false
  let isFirstScene = true

  function getNextGapMs() {
    // Chỉ cho phép đổi khoảng cách khi chạy dev trên máy để thử nhanh; web thật cảnh đầu 10–20s, sau đó 60–120s.
    if (import.meta.env?.DEV && typeof window !== 'undefined' && typeof window.__pairGapMs === 'number') {
      isFirstScene = false
      return Math.max(500, window.__pairGapMs)
    }
    if (isFirstScene) {
      isFirstScene = false
      return FIRST_MIN_GAP_MS + Math.random() * (FIRST_MAX_GAP_MS - FIRST_MIN_GAP_MS)
    }
    return MIN_GAP_MS + Math.random() * (MAX_GAP_MS - MIN_GAP_MS)
  }

  function love(x, y) {
    addFx(
      x,
      y,
      '<path d="M0 8C-16 -4 -8 -16 0 -7C8 -16 16 -4 0 8z" fill="#f3829b"/>',
      [
        { transform: 'scale(0.3)', opacity: 1 },
        { transform: 'translateY(-26px) scale(1.1)', opacity: 1, offset: 0.6 },
        { transform: 'translateY(-54px)', opacity: 0 },
      ],
      1500,
    )
  }

  function later(fn, ms) {
    const id = setTimeout(() => {
      active?.timers.delete(id)
      if (!stopped && active) fn()
    }, ms)
    active?.timers.add(id)
    return id
  }

  // Trạng thái chờ: không có chuyển động (m=null) và có scr để updateActors không tự cho bay đi.
  const waitState = () => ({ t: 0, s: 99, fn: () => {} })

  const getList = (kind) =>
    getPointList?.(kind) ??
    (kind === 'bird' ? layout.birdAt : kind === 'rabbit' ? layout.rabbitAt : kind === 'bee' ? layout.beeAt : layout.butterflyAt)

  // Nếu ốc sên đang ở trên cao thì cho rơi thẳng xuống đường bò trong 0,2–0,5 giây trước khi diễn cảnh.
  function dropSnailToGround(snail, done) {
    const { minX, maxX, y: gy } = layout.snailBounds
    const targetX = Math.max(minX, Math.min(maxX, snail.x))
    snail.hide = 0
    snail.el?.removeAttribute('data-hiding')
    if (Math.abs(snail.y - gy) <= 4) {
      snail.x = targetX
      snail.y = gy
      place(snail)
      done()
      return
    }
    const target = { x: targetX, y: gy }
    const dist = Math.hypot(target.x - snail.x, target.y - snail.y)
    const dur = Math.max(0.2, Math.min(0.5, dist / 450))
    // Phải xóa scr tạm (waitState) để updateActors() chạy moveActor cho ốc sên rơi xuống.
    snail.scr = null
    moveActor(snail, target, dur, 0, 0, () => {
      if (!active) return
      snail.y = gy
      place(snail)
      done()
    })
  }

  function releaseActor(actor, { snapToPerch = false, skipReturnId = null } = {}) {
    if (!actor) return
    actor.scr = null
    actor.m = null
    actor.rest = 2.5 + Math.random() * 3
    actor.el?.removeAttribute('data-flying')

    // Nếu người dùng vừa chạm hoặc kéo chính con này thì để thao tác đó xử lý tiếp.
    if (actor.id === skipReturnId) {
      actor.on = { x: actor.x, y: actor.y }
      place(actor)
      return
    }

    actor.on = { x: actor.x, y: actor.y }

    // Đảm bảo khi dừng giữa chừng không còn con nào lơ lửng trên không.
    if (actor.kind === 'snail') {
      const { minX, maxX, y: gy } = layout.snailBounds
      if (Math.abs(actor.y - gy) > 4) {
        const target = { x: Math.max(minX, Math.min(maxX, actor.x)), y: gy }
        if (snapToPerch || stopped || isMotionReduced()) {
          actor.x = target.x
          actor.y = target.y
          actor.on = target
        } else {
          const dist = Math.hypot(target.x - actor.x, target.y - actor.y)
          place(actor)
          moveActor(actor, target, Math.max(0.2, Math.min(0.5, dist / 450)), 0, 0)
          return
        }
      }
    } else if (actor.kind === 'rabbit') {
      const groundLimit = layout.groundHeight * 0.72
      if (actor.y < groundLimit || actor.y > layout.groundHeight) {
        const list = getList('rabbit')
        const pt = pickFreePoint(list, null, actor.id) ?? findNonOverlappingFallback?.(list?.[0], actor.id)
        if (pt) {
          actor.x = pt.x
          actor.y = pt.y
          actor.on = pt
        }
      }
    } else if (actor.kind === 'butterfly' || actor.kind === 'bee') {
      const list = getList(actor.kind)
      const nearPerch = (list ?? []).some(
        (pt) => Math.hypot(pt.x - actor.x, pt.y - actor.y) < 12 * layout.k,
      )
      if (!nearPerch) {
        const target =
          pickFreePoint(list ?? [], null, actor.id) ??
          findNonOverlappingFallback?.(list?.[0], actor.id)
        if (target) {
          if (snapToPerch || stopped || isMotionReduced()) {
            actor.x = target.x
            actor.y = target.y
            actor.on = target
          } else {
            place(actor)
            moveActor(actor, target, actor.kind === 'bee' ? 1.1 : 1.3, 45 * layout.k, 0)
            return
          }
        }
      }
    } else if (actor.kind === 'bird') {
      const list = getList('bird')
      const nearPerch = (list ?? []).some(
        (pt) => pt !== 'seat' && Math.hypot(pt.x - actor.x, pt.y - actor.y) < 12 * layout.k,
      )
      if (!nearPerch) {
        const perches = (list ?? []).filter((pt) => pt !== 'seat')
        const target =
          pickFreePoint(perches, null, actor.id) ??
          findNonOverlappingFallback?.(perches[0], actor.id)
        if (target) {
          if (snapToPerch || stopped || isMotionReduced()) {
            actor.x = target.x
            actor.y = target.y
            actor.on = target
          } else {
            place(actor)
            moveActor(actor, target, 1.1, 60 * layout.k, 0)
            return
          }
        }
      }
    }
    place(actor)
  }

  function stopCurrent({ snapToPerch = false, skipReturnId = null } = {}) {
    if (!active) return
    const current = active
    active = null
    current.timers.forEach(clearTimeout)
    current.timers.clear()
    current.tempEl?.remove()
    current.actors.forEach((actor) => releaseActor(actor, { snapToPerch, skipReturnId }))
  }

  function scheduleNext() {
    clearTimeout(scheduleTimer)
    scheduleTimer = 0
    if (stopped || isNight || isMotionReduced()) return
    scheduleTimer = setTimeout(() => {
      scheduleTimer = 0
      if (stopped || isNight || isMotionReduced() || document.hidden) {
        scheduleNext()
        return
      }
      runNext()
    }, getNextGapMs())
  }

  function clearStage(zones, skip) {
    const far = (x, y, dist) => zones.every(([zx, zy]) => Math.hypot(x - zx, (y - zy) * 1.3) > dist * layout.k)
    for (const actor of Object.values(state.actors)) {
      if (skip.includes(actor) || actor.kind === 'snail' || actor.dragging || actor.m || actor.scr || actor.on === 'seat') continue
      if (far(actor.x, actor.y, 110)) continue
      const list = getList(actor.kind)
      const candidates = (list ?? []).filter((pt) => pt !== 'seat' && far(pt.x, pt.y, 120))
      const to = pickFreePoint(candidates, actor.on, actor.id)
      if (to && to !== 'seat') {
        moveActor(actor, to, actor.kind === 'rabbit' ? 0.9 : 1.1, 32 * layout.k, actor.kind === 'rabbit' ? 2 : 0)
      }
    }
  }

  function goTo(actor, x, y, then) {
    if (!actor || !active) return
    actor.scr = null
    const dist = Math.hypot(x - actor.x, y - actor.y)
    if (actor.kind === 'snail') {
      if (dist <= 2) {
        actor.x = x
        actor.y = layout.snailBounds.y
        place(actor)
        then?.()
        return
      }
      // Ốc sên luôn trườn sát đất, không nhảy lên.
      moveActor(actor, { x, y: layout.snailBounds.y }, 0.6 + dist / 40, 0, 0, then)
    } else if (actor.kind === 'rabbit') {
      moveActor(actor, { x, y }, 0.5 + dist / 300, 26 * layout.k, Math.max(2, Math.round(dist / 70)), then)
    } else {
      moveActor(actor, { x, y }, 0.8 + dist / 420, 50 * layout.k, 0, then)
    }
  }

  function script(actor, dur, fn, end, { flying = false } = {}) {
    if (!actor) return
    actor.scr = { t: 0, s: dur, fn, end, flying }
    ensureLoop()
  }

  function runPair(pair) {
    const { id, a, b } = pair
    lastPairId = id
    active = { id, actors: [a, b], timers: new Set(), tempEl: null }
    a.m = null
    b.m = null
    a.scr = { t: 0, s: 99, fn: () => {} }
    b.scr = { t: 0, s: 99, fn: () => {} }
    const k = layout.k
    const { x: tx, y: ty, scale: ts } = layout.tree

    const bothDone = (fn) => {
      let c = 0
      return (actor) => {
        if (!active) return
        // Con tới trước đứng/lơ lửng chờ con thứ hai, không tự bay đi.
        if (actor && !actor.m) actor.scr = waitState()
        if (++c === 2) fn()
      }
    }

    if (id === 'bf-bee') {
      const hasTree = Boolean(layout.progress?.hasTree)
      const cx = hasTree ? tx + 190 * ts : layout.P(0.32)
      const cy = hasTree ? ty - 60 * ts : layout.groundHeight * 0.68
      const R = 36 * k
      clearStage([[cx, cy]], [a, b])
      const start = bothDone(() => {
        let ended = 0
        // Đặt mảng vào biến có tên để không bị dính vào dòng let ended = 0 phía trên.
        const dancers = [[a, 0], [b, Math.PI]]
        dancers.forEach(([actor, phase]) => {
          actor.el.setAttribute('data-flying', '')
          script(
            actor,
            5,
            (q, t) => {
              const w = phase + t * 2.7
              const r = R * (1 + 0.25 * Math.sin(t * 1.7))
              const nx = cx + Math.cos(w) * r * 1.35
              q.dir = nx > q.x ? 1 : -1
              q.x = nx
              q.y = cy - t * 9 * k + Math.sin(w) * r * 0.8
            },
            () => {
              if (!active) return
              if (++ended === 2) {
                love(cx, cy - 70 * k)
                active = null
                releaseActor(a)
                releaseActor(b)
                flit(a)
                flit(b)
                scheduleNext()
              }
            },
            { flying: true },
          )
        })
      })
      later(() => {
        goTo(a, cx + R * 1.35, cy, () => start(a))
        goTo(b, cx - R * 1.35, cy, () => start(b))
      }, 450)
      return
    }

    if (id === 'two-rabbits') {
      const hasTree = Boolean(layout.progress?.hasTree)
      // Chưa có cây lớn thì không có táo rơi: hai con thỏ chụm lại chạm mũi trên bãi cỏ trống.
      if (!hasTree) {
        const ax = layout.P(0.3)
        const ay = layout.groundHeight * 0.84
        clearStage([[ax, ay]], [a, b])
        const touchNoses = bothDone(() => {
          a.dir = 1
          b.dir = -1
          place(a)
          place(b)
          for (const actor of [a, b]) {
            actor.el.querySelector('.guest-in')?.animate(
              [{ transform: 'none' }, { transform: 'rotate(9deg) translateX(3px)' }, { transform: 'none' }],
              { duration: 360, iterations: 3 },
            )
          }
          later(() => {
            love((a.x + b.x) / 2, Math.min(a.y, b.y) - 56 * k)
            stopCurrent()
            scheduleNext()
          }, 1200)
        })
        later(() => {
          goTo(a, ax - 20 * k, ay, () => touchNoses(a))
          goTo(b, ax + 20 * k, ay, () => touchNoses(b))
        }, 450)
        return
      }

      const ax = tx + 110 * ts
      const ay = ty + 40 * ts
      clearStage([[ax, ay]], [a, b])
      // Quả táo riêng của cảnh cặp: KHÔNG gọi recordAppleDrop().
      const appleEl = addFx(
        ax,
        ty - 150 * ts,
        `<g transform="scale(${ts * 1.15})"><circle r="8" fill="#d9745d"/><path d="M0 -7q1 -6 5 -7" stroke="#74443a" stroke-width="2" fill="none"/></g>`,
        [{ transform: 'none', easing: 'ease-in' }, { transform: `translate(0, ${ay - ty + 150 * ts - 8 * k}px)` }],
        700,
        true,
      )
      active.tempEl = appleEl
      const eatTogether = bothDone(() => {
        a.dir = 1
        b.dir = -1
        place(a)
        place(b)
        for (const actor of [a, b]) {
          actor.el.querySelector('.guest-in')?.animate(
            [{ transform: 'none' }, { transform: 'rotate(7deg)' }, { transform: 'none' }],
            { duration: 260, iterations: 6 },
          )
        }
        later(() => {
          active?.tempEl?.remove()
          love(a.x, a.y - 60 * k)
          love(b.x, b.y - 58 * k)
          stopCurrent()
          scheduleNext()
        }, 1600)
      })
      later(() => {
        goTo(a, ax - 32 * k, ay, () => eatTogether(a))
        goTo(b, ax + 34 * k, ay, () => eatTogether(b))
      }, 500)
      return
    }

    if (id === 'bf-snail') {
      b.hide = 0
      clearStage([[b.x, b.y]], [a, b])
      goTo(a, b.x, b.y - 26 * k, () => {
        if (!active) return
        actorsLayer?.append(b.el, a.el)
        script(
          b,
          7,
          (q, _t, dt) => {
            q.x += q.dir * 9 * dt
            if (q.x > layout.snailBounds.maxX) q.dir = -1
            if (q.x < layout.snailBounds.minX) q.dir = 1
          },
          () => releaseActor(b),
        )
        script(
          a,
          7,
          (q) => {
            q.x = b.x - 1 * k * b.dir
            q.y = b.y - 27 * k
          },
          () => {
            if (!active) return
            love(a.x, a.y - 26 * k)
            active = null
            releaseActor(a)
            flit(a)
            scheduleNext()
          },
        )
      })
      return
    }

    if (id === 'bird-rabbit') {
      const y = layout.groundHeight * 0.86
      const x0 = layout.P(0.24)
      const x1 = layout.P(0.4)
      clearStage([[x0, y], [(x0 + x1) / 2, y], [x1, y]], [a, b])
      goTo(b, x0, y, () => {
        if (!active) return
        b.dir = 1
        place(b)
        b.scr = waitState()
        goTo(a, x0 - 9 * k, y - 27 * k, () => {
          if (!active) return
          a.dir = 1
          actorsLayer?.append(b.el, a.el)
          love(x0, y - 72 * k)
          const dx = x1 - x0
          script(
            b,
            4.6,
            (q, t) => {
              const h = Math.min(1, t / 4.4)
              const hops = 5
              q.x = x0 + dx * h
              q.y = y - (h < 1 ? Math.abs(Math.sin(h * Math.PI * hops)) * 16 * k : 0)
            },
            () => {
              b.y = y
              releaseActor(b)
            },
          )
          script(
            a,
            4.6,
            (q) => {
              q.x = b.x - 9 * k
              q.y = b.y - 27 * k
            },
            () => {
              if (!active) return
              active = null
              releaseActor(a)
              scheduleNext()
            },
          )
        })
      })
    }
  }

  function runNext() {
    if (stopped || isNight || isMotionReduced() || active) return
    const all = findAvailablePairs(state.actors)
    if (all.length === 0) {
      scheduleNext()
      return
    }
    const nonRepeat = all.filter((p) => p.id !== lastPairId)
    const pool = nonRepeat.length > 0 ? nonRepeat : all
    const chosen = pool[Math.floor(Math.random() * pool.length)]
    runPair(chosen)
  }

  function tick(dt) {
    if (!active) return
    for (const actor of active.actors) {
      if (!actor.m && actor.scr) {
        const s = actor.scr
        s.t += dt
        s.fn(actor, s.t, dt)
        place(actor)
        if (s.t >= s.s) {
          actor.scr = null
          s.end?.()
        }
      }
    }
  }

  // Diễn cảnh cặp ngay tại chỗ người dùng vừa kéo thả hai con vật lại gần nhau.
  function runManualPair(a, b, dropX, dropY) {
    if (stopped || isNight || isMotionReduced() || !a || !b) return
    stopCurrent()
    clearTimeout(scheduleTimer)
    scheduleTimer = 0
    const sceneType = pickDragSceneType(a.kind, b.kind)
    active = { id: `drag:${sceneType}`, actors: [a, b], timers: new Set(), tempEl: null }
    a.m = null
    b.m = null
    a.scr = waitState()
    b.scr = waitState()
    const k = layout.k
    const clampX = (x) => Math.max(layout.sidebarWidth + 44 * k, Math.min(layout.sidebarWidth + layout.V - 44 * k, x))
    const clampSkyY = (y) => Math.max(layout.horizon - 30 * k, Math.min(layout.groundHeight * 0.82, y))

    const bothDone = (fn) => {
      let c = 0
      return (actor) => {
        if (!active) return
        if (actor && !actor.m) actor.scr = waitState()
        if (++c === 2) fn()
      }
    }

    if (sceneType === 'orbit') {
      const cx = clampX(dropX)
      const cy = clampSkyY(dropY)
      const R = 36 * k
      clearStage([[cx, cy]], [a, b])
      const start = bothDone(() => {
        let ended = 0
        const dancers = [[a, 0], [b, Math.PI]]
        dancers.forEach(([actor, phase]) => {
          actor.el.setAttribute('data-flying', '')
          script(
            actor,
            5,
            (q, t) => {
              const w = phase + t * 2.7
              const r = R * (1 + 0.22 * Math.sin(t * 1.7))
              const nx = cx + Math.cos(w) * r * 1.35
              q.dir = nx > q.x ? 1 : -1
              q.x = nx
              q.y = cy - t * 6 * k + Math.sin(w) * r * 0.8
            },
            () => {
              if (!active) return
              if (++ended === 2) {
                love(cx, cy - 58 * k)
                active = null
                releaseActor(a)
                releaseActor(b)
                scheduleNext()
              }
            },
            { flying: true },
          )
        })
      })
      goTo(a, cx + R * 1.35, cy, () => start(a))
      goTo(b, cx - R * 1.35, cy, () => start(b))
      return
    }

    if (sceneType === 'bf-snail') {
      const bf = a.kind === 'butterfly' ? a : b
      const snail = a.kind === 'snail' ? a : b
      // Nếu ốc sên đang ở trên cao thì rơi thẳng xuống đường bò rồi mới bắt đầu cảnh.
      dropSnailToGround(snail, () => {
        if (!active) return
        clearStage([[snail.x, snail.y]], [bf, snail])
        goTo(bf, snail.x, snail.y - 26 * k, () => {
          if (!active) return
          actorsLayer?.append(snail.el, bf.el)
          script(
            snail,
            6,
            (q, _t, dt) => {
              q.x += q.dir * 9 * dt
              if (q.x > layout.snailBounds.maxX) q.dir = -1
              if (q.x < layout.snailBounds.minX) q.dir = 1
            },
            () => releaseActor(snail),
          )
          script(
            bf,
            6,
            (q) => {
              q.x = snail.x - 1 * k * snail.dir
              q.y = snail.y - 27 * k
            },
            () => {
              if (!active) return
              love(bf.x, bf.y - 26 * k)
              active = null
              releaseActor(bf)
              scheduleNext()
            },
          )
        })
      })
      return
    }

    if (sceneType === 'bird-rabbit') {
      const bird = a.kind === 'bird' ? a : b
      const rabbit = a.kind === 'rabbit' ? a : b
      const startPt = getValidDropPoint('rabbit', dropX, dropY, layout)
      const hopTarget = getBirdRabbitHopTarget(startPt.x, startPt.y, layout)
      clearStage([[startPt.x, startPt.y], [hopTarget.x, hopTarget.y]], [bird, rabbit])
      goTo(rabbit, startPt.x, startPt.y, () => {
        if (!active) return
        rabbit.dir = hopTarget.dir
        place(rabbit)
        rabbit.scr = waitState()
        goTo(bird, startPt.x - 9 * k * hopTarget.dir, startPt.y - 27 * k, () => {
          if (!active) return
          bird.dir = hopTarget.dir
          actorsLayer?.append(rabbit.el, bird.el)
          love(startPt.x, startPt.y - 68 * k)
          const dx = hopTarget.x - startPt.x
          script(
            rabbit,
            4.2,
            (q, t) => {
              const h = Math.min(1, t / 4.0)
              const hops = 5
              q.x = startPt.x + dx * h
              q.y = startPt.y - (h < 1 ? Math.abs(Math.sin(h * Math.PI * hops)) * 16 * k : 0)
            },
            () => {
              rabbit.y = startPt.y
              releaseActor(rabbit)
            },
          )
          script(
            bird,
            4.2,
            (q) => {
              q.x = rabbit.x - 9 * k * rabbit.dir
              q.y = rabbit.y - 27 * k
            },
            () => {
              if (!active) return
              active = null
              releaseActor(bird)
              scheduleNext()
            },
          )
        })
      })
      return
    }

    if (sceneType === 'rabbit-nose') {
      const stage = findValidPairStage(dropX, dropY, 20 * k, layout)
      clearStage([[stage.cx, stage.cy]], [a, b])
      const touch = bothDone(() => {
        a.dir = 1
        b.dir = -1
        place(a)
        place(b)
        for (const actor of [a, b]) {
          actor.el.querySelector('.guest-in')?.animate(
            [{ transform: 'none' }, { transform: 'rotate(9deg) translateX(3px)' }, { transform: 'none' }],
            { duration: 360, iterations: 3 },
          )
        }
        later(() => {
          love((a.x + b.x) / 2, Math.min(a.y, b.y) - 56 * k)
          stopCurrent()
          scheduleNext()
        }, 1200)
      })
      goTo(a, stage.a.x, stage.a.y, () => touch(a))
      goTo(b, stage.b.x, stage.b.y, () => touch(b))
      return
    }

    // Mọi cặp khác: nếu có ốc sên thì cho rơi xuống đường bò trước rồi mới bắt đầu cảnh.
    const snails = [a, b].filter((actor) => actor.kind === 'snail')
    const startFriendly = () => {
      if (!active) return
      const anchorSnail = snails[0] ?? null
      const gap = 28 * k
      const stage = findValidPairStage(
        anchorSnail ? anchorSnail.x : dropX,
        anchorSnail ? layout.snailBounds.y : dropY,
        gap,
        layout,
        { anchorSnail },
      )
      clearStage([[stage.cx, stage.cy]], [a, b])
      const greet = bothDone(() => {
        a.dir = a.x <= b.x ? 1 : -1
        b.dir = -a.dir
        place(a)
        place(b)
        for (const actor of [a, b]) {
          actor.el.querySelector('.guest-in')?.animate(
            [{ transform: 'none' }, { transform: 'translateY(-7px)' }, { transform: 'none' }],
            { duration: 360, iterations: 3 },
          )
        }
        later(() => {
          love((a.x + b.x) / 2, Math.min(a.y, b.y) - 50 * k)
          stopCurrent()
          scheduleNext()
        }, 1600)
      })
      if (anchorSnail) {
        const other = anchorSnail === a ? b : a
        // Giữ ốc sên sát đường bò tại chỗ hiện tại, chỉ con kia đi tới bên cạnh.
        goTo(anchorSnail, stage.a.x, stage.a.y, () => greet(anchorSnail))
        goTo(other, stage.b.x, stage.b.y, () => greet(other))
      } else {
        goTo(a, stage.a.x, stage.a.y, () => greet(a))
        goTo(b, stage.b.x, stage.b.y, () => greet(b))
      }
    }

    if (snails.length === 0) {
      startFriendly()
    } else {
      let landed = 0
      for (const snail of snails) {
        dropSnailToGround(snail, () => {
          if (++landed === snails.length) startFriendly()
        })
      }
    }
  }

  return {
    start() {
      isFirstScene = true
      scheduleNext()
    },
    runManualPair,
    stop(opts) {
      clearTimeout(scheduleTimer)
      scheduleTimer = 0
      stopCurrent(opts)
    },
    destroy() {
      stopped = true
      clearTimeout(scheduleTimer)
      scheduleTimer = 0
      stopCurrent({ snapToPerch: true })
    },
    tick,
    isActorInScene(actorId) {
      return Boolean(active && active.actors.some((a) => a.id === actorId))
    },
  }
}
