// Nghe thao tác tay (touch), chuột (pointer), bàn di (wheel) và phím mũi tên cho cảnh quay ngang ở trang chủ.
// Tách ra từ usePanorama.js để mỗi file ngắn gọn, dễ đọc. Không đổi cách chạy.
import { isMotionReduced } from './scenePlay.js'

const LOCK_DISTANCE = 10 // đi đủ 10px mới biết là vuốt ngang hay cuộn dọc
const NEAR_END = 0.14 // dừng cách một đầu ít hơn mức này thì trôi nốt vào đầu đó, để chữ không bị mờ dở
const GLIDE = 300 // trôi thêm quãng bằng tốc độ tay x 300ms, giống cuộn trang trên điện thoại
const MAX_GLIDE = 0.35 // một lần hất không trôi quá mức này, nên không vượt mất con suối
const MOUSE_DISTANCE = 6
const WHEEL_QUIET = 140 // bàn di chuột im bấy lâu (ms) thì coi như đã nhấc tay

export const GLIDE_MS = GLIDE

const isBlocked = (target) => {
  const control = target.closest?.('a, button')
  return Boolean(
    document.querySelector('dialog[open]') ||
      document.documentElement.hasAttribute('data-dragging') ||
      target.closest?.('[data-swing], input, textarea') ||
      (control && !control.classList.contains('day-button')),
  )
}

function blockNextClick() {
  const block = (event) => {
    event.preventDefault()
    event.stopPropagation()
  }
  document.addEventListener('click', block, { capture: true, once: true })
  setTimeout(() => document.removeEventListener('click', block, { capture: true }), 400)
}

export function attachPanoramaInput({ stage, p, target, sizes, moving, frame, apply, begin, glideTo, goTo, latest }) {
  let press = null // lần nhấn đang diễn ra: { x, y, from, locked, onlyBack, points }
  let paint = 0
  let wheelTimer = 0

  const paintSoon = () => {
    paint ||= requestAnimationFrame(() => {
      paint = 0
      apply()
    })
  }
  // Quá mép ngoài cùng thì chỉ nhích ít.
  const setAngle = (raw) => {
    p.current = raw < 0 ? Math.max(-0.05, raw * 0.2) : raw > 1 ? Math.min(1.05, 1 + (raw - 1) * 0.2) : raw
    paintSoon()
  }
  // Thả tay: trôi theo đà rồi dừng. Cảnh gần hơn được coi là cảnh đang xem.
  const settle = (speed = 0) => {
    cancelAnimationFrame(paint)
    paint = 0
    const slide = Math.max(-MAX_GLIDE, Math.min(MAX_GLIDE, speed * GLIDE))
    const stopAt = p.current + slide
    const to = stopAt < NEAR_END ? 0 : stopAt > 1 - NEAR_END ? 1 : stopAt
    const next = to < 0.5 ? 'month' : 'garden'
    const changed = next !== target.current
    target.current = next
    glideTo(to, speed)
    if (changed) latest.current.onChange(next)
  }

  // Dùng chung cho ngón tay và chuột.
  const start = (node, x, y) => {
    if (isBlocked(node)) return
    // Đặt tay xuống lúc cảnh đang trôi thì cảnh dừng lại theo tay.
    if (moving.current) {
      cancelAnimationFrame(frame.current)
      stage.removeAttribute('data-resting')
    }
    const scroller = node.closest?.('[data-big-garden-pan="true"]')
    press = { x, y, from: p.current, locked: false, onlyBack: Boolean(scroller), atEdge: !scroller || scroller.scrollLeft <= 2, points: [] }
  }
  // Trả về true khi đang quay cảnh, để nơi gọi chặn việc cuộn trang.
  const drag = (x, y, time, distance) => {
    const dx = x - press.x
    const dy = y - press.y
    if (!press.locked) {
      if (document.documentElement.hasAttribute('data-dragging')) return void (press = null)
      if (Math.hypot(dx, dy) < distance) return
      // Đang ở quãng giữa thì mọi hướng đều là lướt cảnh. Còn lại:
      // Cuộn dọc, hoặc đang lướt trong khu vườn: để trình duyệt lo.
      if (!moving.current && (Math.abs(dx) <= Math.abs(dy) * 1.2 || (press.onlyBack && !(dx > 0 && press.atEdge)))) {
        press = null
        return
      }
      if (isMotionReduced()) {
        press = null
        const next = dx < 0 ? 'garden' : 'month'
        goTo(next)
        return
      }
      begin()
      press.locked = true
      press.x = x // tính từ đây, để cảnh không nhảy một đoạn lúc bắt đầu
      press.from = p.current
    }
    press.points = [...press.points.slice(-5), [x, time]]
    setAngle(press.from - (x - press.x) / sizes.current.pan)
    return true
  }
  const end = (time) => {
    const last = press
    press = null
    if (!last) return
    if (!last.locked) {
      if (moving.current) settle()
      return
    }
    // Tay đã dừng một lúc rồi mới nhấc thì không trôi. Máy chậm báo thưa nên lấy các điểm trong 150ms cuối.
    const b = last.points.at(-1)
    const a = last.points.find(([, t]) => b[1] - t < 150)
    const speed = time - b[1] < 80 && b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0
    settle(-speed / sizes.current.pan)
  }

  // Ngón tay
  const onTouchStart = (event) => {
    if (event.touches.length !== 1) return end(event.timeStamp)
    start(event.target, event.touches[0].clientX, event.touches[0].clientY)
  }
  const onTouchMove = (event) => {
    if (!press) return
    const { clientX, clientY } = event.touches[0]
    if (drag(clientX, clientY, event.timeStamp, LOCK_DISTANCE) && event.cancelable) event.preventDefault()
  }
  const onTouchEnd = (event) => {
    if (press?.locked) blockNextClick()
    end(event.timeStamp)
  }

  // Chuột: giữ nền rồi kéo ngang. Đang nhấn vào mặt trời, mây, hoa, cảnh vật thì là kéo hình đó, không quay cảnh.
  const onMouseDown = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !stage.contains(event.target)) return
    if (document.documentElement.hasAttribute('data-holding') || event.target.closest('[data-mv]')) return
    start(event.target, event.clientX, event.clientY)
  }
  const onMouseMove = (event) => {
    if (event.pointerType !== 'mouse' || !press) return
    if (event.buttons === 0) return end(event.timeStamp)
    drag(event.clientX, event.clientY, event.timeStamp, MOUSE_DISTANCE)
  }
  const onMouseUp = (event) => {
    if (event.pointerType !== 'mouse') return
    if (press?.locked) blockNextClick()
    end(event.timeStamp)
  }

  // Bàn di chuột: vuốt hai ngón ngang (chuột thường: giữ Shift rồi lăn).
  const onWheel = (event) => {
    const dx = event.deltaX || (event.shiftKey ? event.deltaY : 0)
    if (!moving.current && Math.abs(dx) <= Math.abs(event.shiftKey ? 0 : event.deltaY)) return
    if (event.ctrlKey || document.querySelector('dialog[open]') || isMotionReduced()) return
    const scroller = event.target.closest?.('[data-big-garden-pan="true"]')
    if (!moving.current && scroller && (dx > 0 || scroller.scrollLeft > 2)) return // đang lướt trong khu vườn
    event.preventDefault() // không để trình duyệt lùi trang
    if (!moving.current && (dx > 0) === (target.current === 'garden')) return // không còn cảnh nào ở phía đó
    begin()
    cancelAnimationFrame(frame.current)
    stage.removeAttribute('data-resting')
    setAngle(Math.max(0, Math.min(1, p.current + dx / sizes.current.pan)))
    clearTimeout(wheelTimer)
    wheelTimer = setTimeout(settle, WHEEL_QUIET) // bàn di tự có đà, nên im hẳn mới dừng
  }

  // Phím mũi tên trái, phải.
  const onKey = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || isBlocked(document.activeElement ?? document.body)) return
    const next = { ArrowRight: 'garden', ArrowLeft: 'month' }[event.key]
    if (next) goTo(next)
  }

  const listeners = [
    [document, 'touchstart', onTouchStart, { passive: true }],
    [document, 'touchmove', onTouchMove, { passive: false }],
    [document, 'touchend', onTouchEnd, { passive: true }],
    [document, 'touchcancel', onTouchEnd, { passive: true }],
    [document, 'pointerdown', onMouseDown, { passive: true }],
    [document, 'pointermove', onMouseMove, { passive: true }],
    [document, 'pointerup', onMouseUp, { passive: true }],
    [stage, 'wheel', onWheel, { passive: false }],
    [document, 'keydown', onKey, {}],
  ]
  for (const [node, name, handler, options] of listeners) node.addEventListener(name, handler, options)
  return () => {
    clearTimeout(wheelTimer)
    cancelAnimationFrame(paint)
    cancelAnimationFrame(frame.current)
    for (const [node, name, handler, options] of listeners) node.removeEventListener(name, handler, options)
  }
}
