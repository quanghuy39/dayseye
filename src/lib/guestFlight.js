// Khách bay, bò và nhảy trong khu vườn ở trang chủ. File này chỉ lo khách đang ở đâu, vị trí tính theo khung khu vườn.
// Cánh vỗ, nét mặt, lúc nhảy, lúc ngủ và ốc sên rụt vỏ do index.css lo, dựa vào data-flying, data-asleep, data-hopping, data-hiding.
import { getFreeSpots } from './guests.js'
import { isMotionReduced } from './scenePlay.js'

// pace: số mili giây cho mỗi px đường đi. waveX, waveY, waves: độ lượn.
// tilt: nghiêng mấy độ khi bay. rest: nghỉ ít nhất bao lâu (ms).
const FLIGHTS = {
  butterfly: { pace: 9, waveX: 8, waveY: 13, waves: 9, tilt: 7, rest: 4200 },
  bee: { pace: 6, waveX: 3, waveY: 5, waves: 24, tilt: 7, rest: 2600 },
  bird: { pace: 4.5, waveX: 0, waveY: 0, waves: 1, tilt: -8, rest: 4000 },
  rabbit: { pace: 6.5, waveX: 0, waveY: 0, waves: 1, tilt: 0, rest: 5000 },
  snail: { pace: 45, waveX: 0, waveY: 0, waves: 1, tilt: 0, rest: 1000 },
}
const NEAR = 420 // bướm và ong ưu tiên chỗ cách không quá bấy nhiêu px
const SNAIL_RANGE = 14 // ốc sên bò qua lại quanh điểm giữa khoảng trống ±14px
const SNAIL_HIDE_MS = 2000

const pickOne = (list) => list[Math.floor(Math.random() * list.length)]

// area là thẻ chứa các khách, mỗi khách là một thẻ con có data-guest="butterfly" (GardenGuests.jsx vẽ ra).
export function createFlock(area) {
  const garden = area.parentElement
  const motionSetting = window.matchMedia('(prefers-reduced-motion: reduce)')
  let guests = [] // { kind, element, spot, x, y, side, path, restUntil, hideUntil, snailDir, snailOffset }
  let spots = []
  let isNight = false
  let frame = 0
  let timer = 0
  let active = true
  let pausedAt = 0
  let listening = false

  const getTaken = () => guests.map((guest) => guest.spot?.key)

  // side: 1 là quay mặt sang phải, -1 là sang trái.
  function show(guest, tilt = 0) {
    guest.element.style.transform = `translate(${guest.x}px, ${guest.y}px) rotate(${tilt}deg) scaleX(${guest.side})`
    guest.element.toggleAttribute('data-flying', guest.path !== null)
    guest.element.toggleAttribute('data-asleep', isNight && guest.path === null)
    guest.element.toggleAttribute('data-hiding', guest.kind === 'snail' && guest.hideUntil > performance.now())
  }

  function rest(guest) {
    guest.restUntil = performance.now() + FLIGHTS[guest.kind].rest + Math.random() * 3500
  }

  function land(guest) {
    guest.path = null
    guest.x = guest.spot.x + (guest.kind === 'snail' ? (guest.snailOffset ?? 0) : 0)
    guest.y = guest.spot.y
    rest(guest)
    show(guest)
  }

  function moveTo(guest, spot) {
    const from = { x: guest.x, y: guest.y }
    const distance = Math.hypot(spot.x - from.x, spot.y - from.y)
    guest.spot = spot
    guest.side = spot.x < from.x ? -1 : 1
    if (guest.kind === 'snail') {
      guest.snailOffset = 0
      guest.path = {
        from,
        top: { x: (from.x + spot.x) / 2, y: (from.y + spot.y) / 2 },
        start: performance.now(),
        time: Math.max(2200, Math.min(5000, distance * 14)),
      }
    } else if (guest.kind === 'rabbit') {
      guest.path = {
        from,
        top: { x: (from.x + spot.x) / 2, y: Math.min(from.y, spot.y) - 10 },
        start: performance.now(),
        time: Math.max(900, Math.min(2600, distance * FLIGHTS.rabbit.pace)),
        hops: Math.max(2, Math.min(5, Math.round(distance / 65))),
      }
    } else {
      guest.path = {
        from,
        // Đỉnh của đường cong, cao hơn cả hai đầu nhưng không bay quá cao lên phần câu hỏi.
        top: { x: (from.x + spot.x) / 2, y: Math.max(-90, Math.min(from.y, spot.y) - 60 - distance * 0.18) },
        start: performance.now(),
        time: Math.max(1300, Math.min(4200, distance * FLIGHTS[guest.kind].pace)),
      }
    }
    show(guest)
  }

  function flyAway(guest) {
    const awayKeys = [...garden.querySelectorAll('[data-away]')].map((plant) => plant.closest('[data-day]')?.dataset.day)
    const free = getFreeSpots(guest.kind, spots, [...getTaken(), ...awayKeys])
    const near = free.filter((spot) => Math.hypot(spot.x - guest.x, spot.y - guest.y) < NEAR)
    if (free.length === 0) rest(guest)
    else moveTo(guest, pickOne(near.length > 0 && guest.kind !== 'bird' ? near : free))
  }

  function moveAlong(guest, now) {
    const { from, top, start, time, hops } = guest.path
    const part = Math.min(1, (now - start) / time)
    if (part >= 1) return land(guest)

    if (guest.kind === 'snail') {
      guest.x = from.x + (guest.spot.x - from.x) * part
      guest.y = from.y + (guest.spot.y - from.y) * part
      show(guest, 0)
      return
    }
    if (guest.kind === 'rabbit') {
      guest.x = from.x + (guest.spot.x - from.x) * part
      const baseY = from.y + (guest.spot.y - from.y) * part
      const bounce = Math.abs(Math.sin(part * hops * Math.PI)) * 18
      guest.y = baseY - bounce
      show(guest, 0)
      return
    }

    const { waveX, waveY, waves, tilt } = FLIGHTS[guest.kind]
    const t = part < 0.5 ? 2 * part * part : 1 - 2 * (1 - part) ** 2
    const curve = (axis) => (1 - t) ** 2 * from[axis] + 2 * (1 - t) * t * top[axis] + t * t * guest.spot[axis]
    const wave = Math.sin(part * Math.PI)
    guest.x = curve('x') + Math.cos(part * waves) * waveX * wave
    guest.y = curve('y') + Math.sin(part * waves * 1.7) * waveY * wave
    show(guest, wave * guest.side * tilt)
  }

  function tickSnail(guest, now, dt) {
    if (guest.hideUntil > now) {
      show(guest)
      return false
    }
    if (guest.hideUntil > 0 && guest.hideUntil <= now) {
      guest.hideUntil = 0
    }
    const speed = 7 // px/giây, bò rất chậm
    guest.snailOffset = (guest.snailOffset ?? 0) + (guest.snailDir ?? 1) * speed * dt
    if (guest.snailOffset >= SNAIL_RANGE) {
      guest.snailOffset = SNAIL_RANGE
      guest.snailDir = -1
    } else if (guest.snailOffset <= -SNAIL_RANGE) {
      guest.snailOffset = -SNAIL_RANGE
      guest.snailDir = 1
    }
    guest.side = guest.snailDir ?? 1
    guest.x = guest.spot.x + guest.snailOffset
    guest.y = guest.spot.y
    show(guest)
    return true
  }

  function stop() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
  }

  let lastTime = 0
  function run() {
    stop()
    if (!active || document.hidden || isMotionReduced()) return
    const now = performance.now()
    const dt = lastTime ? Math.min(0.2, (now - lastTime) / 1000) : 0.1
    lastTime = now

    let hasActiveFlight = false
    let hasCrawlingSnail = false
    for (const guest of guests) {
      if (guest.path) {
        moveAlong(guest, now)
        if (guest.path) hasActiveFlight = true
      } else if (!isNight) {
        if (guest.kind === 'snail') {
          if (tickSnail(guest, now, dt)) hasCrawlingSnail = true
        } else if (now >= guest.restUntil) {
          if (guest.kind === 'bird') {
            guest.element.setAttribute('data-hopping', '')
            rest(guest)
          } else {
            flyAway(guest)
            if (guest.path) hasActiveFlight = true
          }
        }
      } else {
        show(guest)
      }
    }

    if (hasActiveFlight) {
      frame = requestAnimationFrame(run)
    } else if (hasCrawlingSnail) {
      // Chỉ có ốc sên đang bò chậm: cập nhật ~10 lần/giây thay vì 60 lần/giây để đỡ tốn pin.
      timer = setTimeout(run, 100)
    } else if (!isNight && guests.length > 0) {
      lastTime = 0
      const wakeTimes = guests.map((guest) =>
        guest.kind === 'snail' && guest.hideUntil > now ? guest.hideUntil : guest.restUntil,
      )
      timer = setTimeout(run, Math.max(50, Math.min(...wakeTimes) - now))
    } else {
      lastTime = 0
    }
  }

  // newGuests: mảng kind vừa mở khóa, sẽ đi/bay/nhảy vào từ bên phải.
  function update(newSpots, newIsNight, newGuests = []) {
    const spotsChanged = newSpots !== spots
    if (newIsNight !== isNight) guests.forEach(rest)
    spots = newSpots
    isNight = newIsNight

    const elements = [...area.children]
    guests = guests.filter((guest) => elements.includes(guest.element))
    for (const guest of guests) {
      if (!spotsChanged) show(guest)
      else {
        guest.spot = spots.find((spot) => spot.key === guest.spot.key) ?? null
        guest.spot ??= pickOne(getFreeSpots(guest.kind, spots, getTaken()))
        if (guest.spot) land(guest)
      }
    }
    guests = guests.filter((guest) => guest.spot)

    const arriving = new Set(Array.isArray(newGuests) ? newGuests : newGuests ? [newGuests] : [])
    for (const element of elements) {
      if (guests.some((guest) => guest.element === element)) continue
      const kind = element.dataset.guest
      const spot = pickOne(getFreeSpots(kind, spots, getTaken()))
      if (!spot) continue
      const guest = { kind, element, spot, side: 1, path: null, hideUntil: 0, snailDir: 1, snailOffset: 0 }
      guests.push(guest)
      if (arriving.has(kind) && !isMotionReduced()) {
        guest.x = garden.clientWidth + 60
        guest.y = kind === 'snail' || kind === 'rabbit' ? spot.y : -40
        moveTo(guest, spot)
      } else land(guest)
    }
    run()
  }

  function handleTouch(event) {
    const guest = guests.find((item) => item.element.contains(event.target))
    if (!guest || guest.path || isNight || isMotionReduced()) return
    if (guest.kind === 'snail') {
      guest.hideUntil = performance.now() + SNAIL_HIDE_MS
      show(guest)
      run()
      return
    }
    flyAway(guest)
    run()
  }

  function handleFlowerDrag(event) {
    if (isMotionReduced()) return
    const guest = guests.find((item) => item.spot.key === event.target.dataset.day)
    if (!guest) return
    flyAway(guest)
    run()
  }

  function handleHopEnd(event) {
    if (event.animationName === 'guest-hop') event.target.closest('[data-guest]')?.removeAttribute('data-hopping')
  }

  function handleVisibility() {
    lastTime = 0
    guests.forEach(rest)
    run()
  }

  function handleMotionSetting() {
    lastTime = 0
    guests.forEach((guest) => {
      guest.hideUntil = 0
      land(guest)
    })
    run()
  }

  function attachListeners() {
    if (listening) return
    listening = true
    garden.addEventListener('guest-touch', handleTouch)
    garden.addEventListener('flower-drag', handleFlowerDrag)
    area.addEventListener('animationend', handleHopEnd)
    document.addEventListener('visibilitychange', handleVisibility)
    motionSetting.addEventListener('change', handleMotionSetting)
  }

  function detachListeners() {
    if (!listening) return
    listening = false
    garden.removeEventListener('guest-touch', handleTouch)
    garden.removeEventListener('flower-drag', handleFlowerDrag)
    area.removeEventListener('animationend', handleHopEnd)
    document.removeEventListener('visibilitychange', handleVisibility)
    motionSetting.removeEventListener('change', handleMotionSetting)
  }

  function setActive(next) {
    const shouldRun = Boolean(next)
    if (shouldRun === active) return
    if (!shouldRun) {
      active = false
      pausedAt = performance.now()
      stop()
      detachListeners()
      return
    }
    const elapsed = pausedAt > 0 ? performance.now() - pausedAt : 0
    pausedAt = 0
    if (elapsed > 0) {
      for (const guest of guests) {
        if (guest.path) guest.path.start += elapsed
        if (guest.restUntil) guest.restUntil += elapsed
        if (guest.hideUntil > 0) guest.hideUntil += elapsed
      }
    }
    active = true
    lastTime = 0
    attachListeners()
    run()
  }

  attachListeners()

  return {
    update,
    setActive,
    destroy() {
      active = false
      stop()
      detachListeners()
    },
  }
}
