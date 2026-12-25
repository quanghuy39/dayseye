// Nền tương tác: chạm hoặc di chuột vào hình trang trí thì hình phản ứng.
// Hình nằm phía sau nội dung nên không tự nhận được cú chạm. File này nghe thao tác trên cả trang,
// tìm xem ở chỗ đó có hình nào không (hình có thuộc tính data-play), rồi gắn data-playing vào hình
// trong một khoảng ngắn. Chuyển động viết ở mục 12 của index.css.
// Không gọi preventDefault và không đụng tới con trỏ, nên cuộn, bấm nút và gõ chữ chạy như bình thường.

// Mỗi loại hình phản ứng trong bao lâu, tính bằng mili giây. Khớp với thời gian trong index.css.
const PLAY_TIMES = {
  cloud: 2800,
  sun: 2000,
  star: 1200,
  flower: 1800,
  leaf: 1600,
  bubble: 1300,
  mailbox: 1600,
  asker: 1500,
}
const SHOOTING_STAR_TIME = 1100
const RAIN_TIME = 2000 // hoa dưới mây rung trong lúc này

const TAP_TIME = 500 // nhấn lâu hơn thì không tính là chạm
const TAP_DISTANCE = 10 // tay lệch xa hơn (px) thì không tính là chạm

// Đọc lại mỗi lần, vì người dùng có thể đổi cài đặt khi web đang mở.
export const isMotionReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Hình đang chạy thì đợi chạy xong, không chạy lại từ đầu.
export function play(shape, time) {
  if (isMotionReduced() || shape.hasAttribute('data-playing')) return
  shape.setAttribute('data-playing', '')
  setTimeout(() => shape.removeAttribute('data-playing'), time)
}

function isTyping() {
  const active = document.activeElement
  return Boolean(active && (active.matches('input, textarea') || active.isContentEditable))
}

// Mây buổi tối và sao ban ngày vẫn còn trên trang nhưng trong suốt.
function isHidden(shape) {
  for (let element = shape; element; element = element.parentElement) {
    if (getComputedStyle(element).opacity === '0') return true
  }
  return false
}

// Những thứ che mất hình ở phía sau: nút, ô chữ, hộp thoại, phần tử có màu nền, và hình vẽ khác như quả đồi.
function isCovering(element) {
  if (element.closest('a, button, input, textarea, label, dialog, [contenteditable="true"]')) return true
  if (element instanceof SVGGeometryElement) return true
  // Màu trong suốt được trình duyệt ghi là "rgba(0, 0, 0, 0)" hoặc "oklab(... / 0)".
  return !/(, 0\)|\/ 0\)|transparent)$/.test(getComputedStyle(element).backgroundColor)
}

// Tìm hình ở điểm (x, y), xét lần lượt từ lớp trên cùng xuống.
function findShape(x, y) {
  for (const element of document.elementsFromPoint(x, y)) {
    // body có màu nền và đứng trước lớp nền -z-10, nhưng không che hình trên màn hình.
    if (element === document.body || element === document.documentElement) continue
    const shape = element.closest('[data-play]')
    if (shape && isHidden(shape)) continue
    if (shape) return shape
    if (isCovering(element)) return null
  }
  return null
}

// Mưa từ đám mây làm các cây ở phía dưới rung theo.
function shakePlantsUnder(cloud) {
  const { left, right, top } = cloud.getBoundingClientRect()
  for (const plant of document.querySelectorAll('.stalk')) {
    const box = plant.getBoundingClientRect()
    const middle = box.left + box.width / 2
    if (middle < left - 20 || middle > right + 20 || box.top < top) continue
    plant.setAttribute('data-wet', '')
    setTimeout(() => plant.removeAttribute('data-wet'), RAIN_TIME)
  }
}

let starCount = 0

function touchShape(shape) {
  if (isMotionReduced() || shape.hasAttribute('data-playing')) return
  const kind = shape.dataset.play
  play(shape, PLAY_TIMES[kind])
  if (kind === 'cloud') shakePlantsUnder(shape)
  if (kind === 'star') {
    starCount += 1
    if (starCount % 3 === 0) play(document.querySelector('.shooting-star'), SHOOTING_STAR_TIME)
  }
}

// Bắt đầu nghe, gọi một lần trong App.jsx. Trả về hàm để thôi nghe.
export function startScenePlay() {
  let press = null // lần nhấn đang diễn ra: { shape, x, y, time }
  let mouse = null // vị trí chuột mới nhất
  let hovered = null // hình đang có chuột ở trên
  let frame = 0

  function handleDown(event) {
    if (!event.isPrimary) return // ngón tay thứ hai
    press = null
    if (event.button !== 0 || isTyping() || isMotionReduced()) return
    const shape = findShape(event.clientX, event.clientY)
    if (shape) press = { shape, x: event.clientX, y: event.clientY, time: event.timeStamp }
  }

  function handleUp(event) {
    if (!event.isPrimary || !press) return
    const { shape, x, y, time } = press
    press = null
    const distance = Math.hypot(event.clientX - x, event.clientY - y)
    if (distance < TAP_DISTANCE && event.timeStamp - time < TAP_TIME) touchShape(shape)
  }

  // Trình duyệt báo hủy khi người dùng đang kéo để cuộn trang.
  function handleCancel(event) {
    if (event.isPrimary) press = null
  }

  function handleMove(event) {
    if (event.pointerType !== 'mouse') return
    mouse = { x: event.clientX, y: event.clientY }
    if (!frame) frame = requestAnimationFrame(updateHover) // tối đa một lần mỗi khung hình
  }

  function updateHover() {
    frame = 0
    const shape = isTyping() || isMotionReduced() ? null : findShape(mouse.x, mouse.y)
    if (shape === hovered) return
    hovered?.removeAttribute('data-hover')
    shape?.setAttribute('data-hover', '')
    hovered = shape
  }

  // capture: chạy trước các phần khác của web, để thấy trang đúng như lúc người dùng nhấn xuống.
  const options = { passive: true, capture: true }
  document.addEventListener('pointerdown', handleDown, options)
  document.addEventListener('pointerup', handleUp, options)
  document.addEventListener('pointercancel', handleCancel, options)
  document.addEventListener('pointermove', handleMove, options)

  return () => {
    cancelAnimationFrame(frame)
    document.removeEventListener('pointerdown', handleDown, options)
    document.removeEventListener('pointerup', handleUp, options)
    document.removeEventListener('pointercancel', handleCancel, options)
    document.removeEventListener('pointermove', handleMove, options)
  }
}
