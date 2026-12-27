// Kéo hình ở nền: hoa, mây, mặt trời, trăng, lá. scenePlay.js nghe chuột và ngón tay rồi gọi sang đây.
// Chỉ là hiệu ứng trên màn hình: không lưu gì, không gọi database.
//
// Mỗi hình đang di chuyển là một "lò xo": có vị trí hiện tại và đích, mỗi nhịp tiến gần đích thêm một chút.
//   pull  lực kéo về đích, càng lớn càng nhanh
//   slow  phần tốc độ còn giữ lại sau mỗi nhịp, càng gần 1 thì càng trôi lâu

const STEP_TIME = 1000 / 60 // một nhịp tính, để màn hình 120Hz không chạy nhanh gấp đôi
const LEAF_REACH = 240 // lá cách tay xa hơn (px) thì không ngả
const SUN_LIMIT = 40 // mặt trời nhích tối đa bao nhiêu px
const WIND_TIME = 420 // hai vệt gió cách nhau ít nhất bấy nhiêu mili giây

const springs = new Set() // các hình đang di chuyển
let current = null // lần kéo đang diễn ra: { shape, move, drop, cancel }
let frame = 0
let lastTime = 0

function createSpring(settings) {
  return { x: 0, y: 0, speedX: 0, speedY: 0, targetX: 0, targetY: 0, isReturning: false, ...settings }
}

function startSpring(spring) {
  springs.add(spring)
  if (frame) return
  lastTime = performance.now()
  frame = requestAnimationFrame(tick)
}

function endSpring(spring) {
  springs.delete(spring)
  spring.end()
}

function stepSpring(spring) {
  spring.speedX = (spring.speedX + (spring.targetX - spring.x) * spring.pull) * spring.slow
  spring.speedY = (spring.speedY + (spring.targetY - spring.y) * spring.pull) * spring.slow
  spring.x += spring.speedX
  spring.y += spring.speedY
}

function hasArrived({ x, y, targetX, targetY, speedX, speedY }) {
  return Math.hypot(targetX - x, targetY - y) < 0.6 && Math.hypot(speedX, speedY) < 0.3
}

// Chạy mỗi khung hình khi có hình đang di chuyển. Hết hình thì dừng hẳn, để không tốn pin.
function tick(now) {
  // Đang kéo mà hộp thoại mở ra, hoặc hình không còn trên trang (đổi tháng, sang trang khác) thì thôi kéo.
  if (current && (!current.shape.isConnected || document.querySelector('dialog[open]'))) cancelDrag()

  // Máy bị khựng thì bỏ bớt nhịp, không chạy bù cả đoạn dài.
  const steps = Math.min(3, Math.round((now - lastTime) / STEP_TIME))
  lastTime += steps * STEP_TIME
  if (now - lastTime > 100) lastTime = now

  for (const spring of springs) {
    for (let step = 0; step < steps; step++) stepSpring(spring)
    if (!spring.shape.isConnected || (spring.isReturning && hasArrived(spring))) endSpring(spring)
    else spring.show(spring)
  }
  frame = springs.size > 0 ? requestAnimationFrame(tick) : 0
}

// Bản sao của một hình, đặt được ở bất kỳ đâu trên trang. Màu cây lấy từ biến CSS của từng vùng
// (.garden-row-1, .calendar-page...), ra ngoài vùng đó sẽ mất màu, nên phải chép màu đã tính ra.
export function cloneWithColors(source) {
  const copy = source.cloneNode(true)
  const originals = source.querySelectorAll('*')
  copy.querySelectorAll('*').forEach((element, index) => {
    const { fill, stroke } = getComputedStyle(originals[index])
    element.style.fill = fill
    element.style.stroke = stroke
  })
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  group.append(...copy.childNodes)
  return group
}

// Khung vẽ không có kích thước, nằm cố định trên màn hình, không nhận thao tác bấm.
export function createOverlay(className, content) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', className)
  svg.append(content)
  return svg
}

// HOA: bản sao bay theo tay, nghiêng theo tốc độ, hoa thật tạm ẩn. Thả ra thì bản sao bay về rồi hoa thật hiện lại.
// Bông hoa hỏi chuyện trên điện thoại chỉ có phần đầu hoa, không có thân (stalk).
function dragFlower(shape, { plant: targetPlant, onReturn }) {
  const plant = targetPlant ?? shape.querySelector('.stalk') ?? shape.querySelector('.flower-head')
  if (!plant || plant.hasAttribute('data-away')) return null

  const start = plant.getScreenCTM() // e, f là gốc cây trên màn hình
  const size = Math.hypot(start.a, start.b)
  const baseAngle = (Math.atan2(start.b, start.a) * 180) / Math.PI
  const copy = cloneWithColors(plant)
  const overlay = createOverlay('flying-flower', copy)
  document.body.append(overlay)
  plant.setAttribute('data-away', '')

  let maxDist = 0
  let lastDx = 0

  const spring = createSpring({
    shape,
    pull: 0.16,
    slow: 0.74,
    show({ x, y, speedX, isReturning }) {
      // Trang có thể vừa cuộn hoặc đổi cỡ, nên lúc bay về luôn nhắm tới chỗ hiện tại của hoa thật.
      if (isReturning) {
        const home = plant.getScreenCTM()
        spring.targetX = home.e - start.e
        spring.targetY = home.f - start.f
      }
      const tilt = Math.max(-38, Math.min(38, speedX * 1.6))
      const scale = size * (isReturning ? 1 : 1.12)
      copy.setAttribute('transform', `translate(${start.e + x} ${start.f + y}) rotate(${baseAngle + tilt}) scale(${scale})`)
    },
    end() {
      overlay.remove()
      plant.removeAttribute('data-away')
      if (spring.isReturning && shape.isConnected) onReturn({ maxDist, dx: lastDx, plant })
    },
  })
  spring.show(spring)
  startSpring(spring)

  return {
    move(dx, dy) {
      maxDist = Math.max(maxDist, Math.hypot(dx, dy))
      lastDx = dx
      spring.targetX = dx
      spring.targetY = dy
    },
    drop() {
      Object.assign(spring, { isReturning: true, pull: 0.05, slow: 0.82 })
    },
    cancel: () => endSpring(spring),
  }
}

// Dịch một hình trong nền. Đặt lên thẻ <g> bên trong, vì thẻ <svg> bên ngoài đã dùng để đặt vị trí.
// Bên trong <svg> tính theo đơn vị của viewBox, nên phải đổi từ px.
function moveShape(shape, x, y) {
  const unit = shape.ownerSVGElement.getScreenCTM()?.a || 1 // hình đang bị ẩn trên cỡ màn hình này thì không đo được
  shape.setAttribute('transform', `translate(${x / unit} ${y / unit})`)
}

// MÂY: nặng và chậm, các mây khác nhích theo 1/4. Thả ra thì trôi thêm một chút rồi từ từ về.
const cloudSprings = new Map() // đám mây -> lò xo của nó

function showClouds() {
  for (const cloud of document.querySelectorAll('[data-play="cloud"]')) {
    let x = 0
    let y = 0
    for (const [moving, spring] of cloudSprings) {
      const part = moving === cloud ? 1 : 0.25
      x += spring.x * part
      y += spring.y * part
    }
    if (cloudSprings.size > 0) moveShape(cloud, x, y)
    else cloud.removeAttribute('transform')
  }
}

// Vệt gió ở phía sau đám mây, angle là hướng bay.
function showWind(cloud, angle) {
  const { left, top, width, height } = cloud.getBoundingClientRect()
  const x = left + width / 2 - Math.cos(angle) * width * 0.62
  const y = top + height / 2 - Math.sin(angle) * width * 0.43
  const lines = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  lines.setAttribute('transform', `translate(${x} ${y}) rotate(${(angle * 180) / Math.PI}) translate(-75 -30)`)
  lines.innerHTML = `<path d="M0 12C40 2 80 22 130 10"/>
    <path d="M14 32C60 22 90 42 148 30" style="animation-delay:0.12s"/>
    <path d="M4 52C44 44 80 60 118 50" style="animation-delay:0.22s"/>`
  const wind = createOverlay('wind', lines)
  cloud.closest('.scene').append(wind) // nằm trong nền, nên không che chữ
  setTimeout(() => wind.remove(), 1300)
}

function dragCloud(cloud, { leanPlants }) {
  const spring = cloudSprings.get(cloud) ?? createSpring({ shape: cloud, show: showClouds })
  clearTimeout(spring.timer)
  Object.assign(spring, { pull: 0.006, slow: 0.92, isReturning: false })
  spring.end = () => {
    clearTimeout(spring.timer)
    cloudSprings.delete(cloud)
    showClouds()
  }
  cloudSprings.set(cloud, spring)
  startSpring(spring)

  // Nắm lại lúc mây đang trôi về thì kéo tiếp từ chỗ đó, không nhảy.
  const startX = spring.x
  const startY = spring.y
  let wind = { x: 0, y: 0, time: 0 } // chỗ của vệt gió gần nhất

  function drop() {
    spring.targetX = spring.x + spring.speedX * 25
    spring.targetY = spring.y + spring.speedY * 25
    spring.timer = setTimeout(() => {
      Object.assign(spring, { targetX: 0, targetY: 0, isReturning: true, pull: 0.0022, slow: 0.94 })
    }, 700)
  }

  return {
    move(dx, dy) {
      spring.targetX = startX + dx
      spring.targetY = startY + dy * 0.6
      const now = performance.now()
      const windX = dx - wind.x
      const windY = dy - wind.y
      if (now - wind.time < WIND_TIME || Math.hypot(windX, windY) < 14) return
      wind = { x: dx, y: dy, time: now }
      showWind(cloud, Math.atan2(windY, windX))
      leanPlants(() => (windX > 0 ? 8 : -8), 'wind', 900)
    },
    drop,
    cancel: drop,
  }
}

// MẶT TRỜI, TRĂNG: dẻo như thạch, kéo càng xa càng khó nhích, thả ra thì nảy về.
const sunSprings = new Map()

function dragSun(sun) {
  const spring = sunSprings.get(sun) ?? createSpring({ shape: sun, pull: 0.14, slow: 0.84 })
  spring.show = ({ x, y }) => moveShape(sun, x, y)
  spring.end = () => {
    sunSprings.delete(sun)
    sun.removeAttribute('transform')
  }
  spring.isReturning = false
  sunSprings.set(sun, spring)
  startSpring(spring)

  function drop() {
    Object.assign(spring, { targetX: 0, targetY: 0, isReturning: true })
  }
  return {
    move(dx, dy) {
      const part = SUN_LIMIT / (Math.hypot(dx, dy) + 60)
      spring.targetX = dx * part
      spring.targetY = dy * part
    },
    drop,
    cancel: drop,
  }
}

// LÁ: các lá quanh điểm (x, y) ngả theo hướng tay hoặc chuột rồi tự đứng lại. moveX là vừa đi ngang bao nhiêu px.
export function bendLeaves(x, y, moveX) {
  const leaves = [...document.querySelectorAll('[data-play="leaf"]')]
  const boxes = leaves.map((leaf) => leaf.getBoundingClientRect()) // đo hết rồi mới đổi, để trình duyệt không phải đo lại từng lá
  for (const [index, leaf] of leaves.entries()) {
    const { left, top, width, height } = boxes[index]
    const distance = Math.hypot(left + width / 2 - x, top + height / 2 - y)
    if (distance > LEAF_REACH) continue
    const angle = Math.max(-26, Math.min(26, moveX * 3 * (1 - distance / 300)))
    leaf.style.setProperty('--bend', `${angle}deg`)
    clearTimeout(leaf.bendTimer)
    leaf.bendTimer = setTimeout(() => leaf.style.removeProperty('--bend'), 350)
  }
}

function dragLeaf() {
  let lastX = null
  let lastBend = 0
  return {
    move(dx, dy, x, y) {
      // Chuột có thể báo nhiều lần trong một khung hình, mỗi khung hình chỉ cần tính một lần.
      const now = performance.now()
      if (now - lastBend < STEP_TIME) return
      lastBend = now
      if (lastX !== null) bendLeaves(x, y, x - lastX)
      lastX = x
    },
    drop() {},
    cancel() {},
  }
}

const DRAGS = { flower: dragFlower, asker: dragFlower, day: dragFlower, cloud: dragCloud, sun: dragSun, leaf: dragLeaf }

export const canDrag = (kind) => kind in DRAGS
export const isDragging = () => current !== null

// Trả về false khi không kéo được, ví dụ hoa đang bay về.
// actions: { onReturn, leanPlants }. onReturn chạy khi hoa đã về chỗ cũ, leanPlants làm các cây trên trang nghiêng.
export function startDrag(kind, shape, actions) {
  const drag = DRAGS[kind](shape, actions)
  if (!drag) return false
  current = { shape, ...drag }
  return true
}

// dx, dy là khoảng cách từ chỗ nhấn xuống. x, y là vị trí tay trên màn hình.
export function moveDrag(dx, dy, x, y) {
  current?.move(dx, dy, x, y)
}

// Thả tay: hình tự về chỗ cũ.
export function dropDrag() {
  current?.drop()
  current = null
}

// Bị ngắt giữa chừng: hoa về ngay lập tức, mây và mặt trời thì từ từ về.
export function cancelDrag() {
  current?.cancel()
  current = null
}
