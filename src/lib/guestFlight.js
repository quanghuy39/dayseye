// Khách bay trong khu vườn ở trang chủ. File này chỉ lo khách đang ở đâu, vị trí tính theo khung của khu vườn.
// Cánh vỗ, nét mặt, lúc nhảy và lúc ngủ do index.css lo, dựa vào data-flying, data-asleep, data-hopping.
import { getFreeSpots } from './guests.js'
import { isMotionReduced } from './scenePlay.js'

// pace: số mili giây cho mỗi px đường bay. waveX, waveY, waves: lượn ngang, lượn dọc bao nhiêu px và nhanh hay chậm.
// tilt: nghiêng mấy độ khi bay. rest: đậu ít nhất bao lâu, tính bằng mili giây.
const FLIGHTS = {
  butterfly: { pace: 9, waveX: 8, waveY: 13, waves: 9, tilt: 7, rest: 4200 },
  bee: { pace: 6, waveX: 3, waveY: 5, waves: 24, tilt: 7, rest: 2600 },
  bird: { pace: 4.5, waveX: 0, waveY: 0, waves: 1, tilt: -8, rest: 4000 },
}
const NEAR = 420 // bướm và ong ưu tiên chỗ cách không quá bấy nhiêu px

const pickOne = (list) => list[Math.floor(Math.random() * list.length)]

// area là thẻ chứa các khách, mỗi khách là một thẻ con có data-guest="butterfly" (GardenGuests.jsx vẽ ra).
export function createFlock(area) {
  const garden = area.parentElement
  const motionSetting = window.matchMedia('(prefers-reduced-motion: reduce)')
  let guests = [] // { kind, element, spot, x, y, side, path, restUntil }, path khác null là đang bay
  let spots = []
  let isNight = false
  let frame = 0
  let timer = 0

  const getTaken = () => guests.map((guest) => guest.spot?.key)

  // side: 1 là quay mặt sang phải, -1 là sang trái.
  function show(guest, tilt = 0) {
    guest.element.style.transform = `translate(${guest.x}px, ${guest.y}px) rotate(${tilt}deg) scaleX(${guest.side})`
    guest.element.toggleAttribute('data-flying', guest.path !== null)
    // Đang bay mà trời tối thì bay tới chỗ đậu rồi mới ngủ.
    guest.element.toggleAttribute('data-asleep', isNight && guest.path === null)
  }

  function rest(guest) {
    guest.restUntil = performance.now() + FLIGHTS[guest.kind].rest + Math.random() * 3500
  }

  // Đặt khách vào thẳng chỗ đậu, không bay.
  function land(guest) {
    guest.path = null
    guest.x = guest.spot.x
    guest.y = guest.spot.y
    rest(guest)
    show(guest)
  }

  function flyTo(guest, spot) {
    const from = { x: guest.x, y: guest.y }
    const distance = Math.hypot(spot.x - from.x, spot.y - from.y)
    guest.spot = spot
    guest.side = spot.x < from.x ? -1 : 1
    guest.path = {
      from,
      // Đỉnh của đường cong, cao hơn cả hai đầu nhưng không bay quá cao lên phần câu hỏi.
      top: { x: (from.x + spot.x) / 2, y: Math.max(-90, Math.min(from.y, spot.y) - 60 - distance * 0.18) },
      start: performance.now(),
      time: Math.max(1300, Math.min(4200, distance * FLIGHTS[guest.kind].pace)),
    }
    show(guest)
  }

  // Bay sang chỗ khác. Không còn chỗ trống thì đậu yên.
  function flyAway(guest) {
    // Bông hoa đang bị kéo đi (data-away) thì không đậu được.
    const awayKeys = [...garden.querySelectorAll('[data-away]')].map((plant) => plant.closest('[data-day]')?.dataset.day)
    const free = getFreeSpots(guest.kind, spots, [...getTaken(), ...awayKeys])
    const near = free.filter((spot) => Math.hypot(spot.x - guest.x, spot.y - guest.y) < NEAR)
    if (free.length === 0) rest(guest)
    else flyTo(guest, pickOne(near.length > 0 && guest.kind !== 'bird' ? near : free))
  }

  function moveAlong(guest, now) {
    const { from, top, start, time } = guest.path
    const { waveX, waveY, waves, tilt } = FLIGHTS[guest.kind]
    const part = Math.min(1, (now - start) / time) // đã đi được mấy phần đường, từ 0 đến 1
    if (part >= 1) return land(guest)

    const t = part < 0.5 ? 2 * part * part : 1 - 2 * (1 - part) ** 2 // chậm lúc cất cánh và lúc đậu
    const curve = (axis) => (1 - t) ** 2 * from[axis] + 2 * (1 - t) * t * top[axis] + t * t * guest.spot[axis]
    const wave = Math.sin(part * Math.PI) // giữa đường lượn nhiều nhất, hai đầu không lượn
    guest.x = curve('x') + Math.cos(part * waves) * waveX * wave
    guest.y = curve('y') + Math.sin(part * waves * 1.7) * waveY * wave
    show(guest, wave * guest.side * tilt)
  }

  function stop() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
  }

  // Một nhịp. Có khách đang bay thì chạy tiếp ở khung hình sau, mọi khách đều đậu thì hẹn giờ
  // tới lúc có khách muốn bay. Buổi tối, tab bị ẩn hoặc "Giảm chuyển động" thì không hẹn gì cả.
  function run() {
    stop()
    if (document.hidden || isMotionReduced()) return
    const now = performance.now()
    for (const guest of guests) {
      if (guest.path) moveAlong(guest, now)
      else if (!isNight && now >= guest.restUntil) {
        if (guest.kind !== 'bird') flyAway(guest)
        else {
          guest.element.setAttribute('data-hopping', '')
          rest(guest)
        }
      }
    }
    if (guests.some((guest) => guest.path)) frame = requestAnimationFrame(run)
    else if (!isNight && guests.length > 0) {
      timer = setTimeout(run, Math.max(50, Math.min(...guests.map((guest) => guest.restUntil)) - now))
    }
  }

  // Gọi mỗi khi dữ liệu, cỡ màn hình hoặc cảnh đổi. newGuest là khách vừa tới, sẽ bay vào từ bên phải.
  function update(newSpots, newIsNight, newGuest) {
    const spotsChanged = newSpots !== spots
    if (newIsNight !== isNight) guests.forEach(rest) // trời sáng thì không bay lên cùng một lúc
    spots = newSpots
    isNight = newIsNight

    const elements = [...area.children]
    guests = guests.filter((guest) => elements.includes(guest.element))
    for (const guest of guests) {
      if (!spotsChanged) show(guest)
      else {
        // Vẫn đậu ở ngày cũ, chỉ lấy tọa độ mới. Ngày đó không còn cây thì chọn chỗ khác.
        guest.spot = spots.find((spot) => spot.key === guest.spot.key) ?? null
        guest.spot ??= pickOne(getFreeSpots(guest.kind, spots, getTaken()))
        if (guest.spot) land(guest)
      }
    }
    guests = guests.filter((guest) => guest.spot)

    for (const element of elements) {
      if (guests.some((guest) => guest.element === element)) continue
      const kind = element.dataset.guest
      const spot = pickOne(getFreeSpots(kind, spots, getTaken()))
      if (!spot) continue
      const guest = { kind, element, spot, side: 1 }
      guests.push(guest)
      if (kind === newGuest && !isMotionReduced()) {
        guest.x = garden.clientWidth + 60
        guest.y = -40
        flyTo(guest, spot)
      } else land(guest)
    }
    run()
  }

  // Chạm vào khách. scenePlay.js báo sang bằng sự kiện này. Buổi tối thì khách chỉ cựa mình, do index.css lo.
  function handleTouch(event) {
    const guest = guests.find((item) => item.element.contains(event.target))
    if (!guest || guest.path || isNight) return
    flyAway(guest)
    run()
  }

  // Bông hoa vừa bị kéo đi: khách đang đậu hoặc đang bay tới đó thì sang chỗ khác, kể cả buổi tối.
  function handleFlowerDrag(event) {
    const guest = guests.find((item) => item.spot.key === event.target.dataset.day)
    if (!guest) return
    flyAway(guest)
    run()
  }

  // Nhảy xong thì gỡ dấu, để lần sau nhảy lại được.
  function handleHopEnd(event) {
    if (event.animationName === 'guest-hop') event.target.closest('[data-guest]').removeAttribute('data-hopping')
  }

  function handleVisibility() {
    guests.forEach(rest) // vừa quay lại tab thì không bay lên cùng một lúc
    run()
  }

  function handleMotionSetting() {
    guests.forEach(land)
    run()
  }

  garden.addEventListener('guest-touch', handleTouch)
  garden.addEventListener('flower-drag', handleFlowerDrag)
  area.addEventListener('animationend', handleHopEnd)
  document.addEventListener('visibilitychange', handleVisibility)
  motionSetting.addEventListener('change', handleMotionSetting)

  return {
    update,
    destroy() {
      stop()
      garden.removeEventListener('guest-touch', handleTouch)
      garden.removeEventListener('flower-drag', handleFlowerDrag)
      area.removeEventListener('animationend', handleHopEnd)
      document.removeEventListener('visibilitychange', handleVisibility)
      motionSetting.removeEventListener('change', handleMotionSetting)
    },
  }
}
