// Chơi với con suối ở trang chủ: chạm hoặc rê chuột qua thì nước gợn, chạm một cái thì cá nhảy lên.
// Gợn nước chỉ là hình tạm: vẽ xong thì tự xóa, không lưu gì.
const SVG = 'http://www.w3.org/2000/svg'
const HOVER_STEP = 34 // rê chuột đi bấy nhiêu px thì có một gợn nhỏ
const JUMP_TIME = 850

// svg: lớp mặt đất trong PanoramaHills.jsx. Trả về hàm gỡ bỏ.
export function attachStreamPlay(svg) {
  const water = svg.querySelector('.stream-water')
  const ripples = svg.querySelector('[data-ripples]')
  const fish = svg.querySelector('[data-fish]')
  let isJumping = false
  let lastHover = null
  const timers = new Set()

  // Đổi chỗ chạm trên màn hình thành chỗ trong hình. Càng gần người xem thì gợn và cá càng to.
  const getSpot = (event) => {
    const box = svg.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = event.clientY - box.top
    const area = water.getBBox()
    return { x, y, scale: 0.4 + 0.7 * ((y - area.y) / area.height) }
  }

  const addRipple = ({ x, y, scale }, size = 1, delay = 0) => {
    const ring = document.createElementNS(SVG, 'ellipse')
    const attributes = { cx: x, cy: y, rx: 40, ry: 15, fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: 0 }
    for (const [name, value] of Object.entries(attributes)) ring.setAttribute(name, value)
    ring.style.transformOrigin = `${x}px ${y}px`
    ripples.append(ring)
    const wave = ring.animate(
      [
        { transform: 'scale(0.1)', opacity: 0.9 },
        { transform: `scale(${scale * size})`, opacity: 0 },
      ],
      { duration: 950, delay, easing: 'ease-out' },
    )
    wave.onfinish = () => ring.remove()
  }

  const jump = (spot) => {
    if (isJumping) return
    isJumping = true
    const { x, y, scale } = spot
    // Nhảy về phía còn nước, để không rơi lên bờ.
    const point = svg.createSVGPoint()
    Object.assign(point, { x: x + 44 * scale, y })
    const side = water.isPointInFill(point) ? 1 : -1
    // Đường cong nhảy: lên cao nhất ở giữa, đầu chúc xuống khi rơi.
    const at = (t) => ({
      transform: `translate(${x + side * 44 * scale * t}px, ${y - Math.sin(t * Math.PI) * 74 * scale}px) scale(${side * scale}, ${scale}) rotate(${-55 + 110 * t}deg)`,
      opacity: t === 0 || t === 1 ? 0 : 1,
    })
    fish.animate([0, 0.08, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92, 1].map((t) => ({ ...at(t), offset: t })), JUMP_TIME)
    const timer = setTimeout(() => {
      timers.delete(timer)
      isJumping = false
      addRipple({ x: x + side * 44 * scale, y, scale }, 0.9)
    }, JUMP_TIME)
    timers.add(timer)
  }

  const onDown = (event) => {
    const spot = getSpot(event)
    addRipple(spot)
    addRipple(spot, 1.5, 160)
  }
  const onHover = (event) => {
    if (event.pointerType !== 'mouse' || event.buttons) return
    if (lastHover && Math.hypot(event.clientX - lastHover.x, event.clientY - lastHover.y) < HOVER_STEP) return
    lastHover = { x: event.clientX, y: event.clientY }
    addRipple(getSpot(event), 0.6)
  }
  // Lướt cảnh thì trình duyệt không báo click (xem blockNextClick), nên cá chỉ nhảy khi chạm thật.
  const onClick = (event) => jump(getSpot(event))

  water.addEventListener('pointerdown', onDown)
  water.addEventListener('pointermove', onHover)
  water.addEventListener('click', onClick)
  return () => {
    for (const timer of timers) clearTimeout(timer)
    water.removeEventListener('pointerdown', onDown)
    water.removeEventListener('pointermove', onHover)
    water.removeEventListener('click', onClick)
  }
}
