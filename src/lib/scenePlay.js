// Nền tương tác: chạm, di chuột hoặc kéo hình trang trí thì hình phản ứng.
// Hình nằm phía sau nội dung nên không tự nhận được cú chạm. File này nghe thao tác trên cả trang,
// tìm xem ở chỗ đó có hình nào không (hình có thuộc tính data-play), rồi gắn data-playing vào hình
// trong một khoảng ngắn. Chuyển động khi chạm viết ở mục 12 của index.css, việc kéo nằm ở sceneDrag.js.
// Không đụng tới con trỏ. Chỉ chặn trình duyệt ở 4 chỗ cuối file, nên cuộn, bấm nút và gõ chữ chạy như bình thường.
import {
  bendLeaves,
  canDrag,
  cancelDrag,
  cloneWithColors,
  createOverlay,
  dropDrag,
  isDragging,
  moveDrag,
  startDrag,
} from './sceneDrag.js'

// Mỗi loại hình phản ứng trong bao lâu, tính bằng mili giây. Khớp với thời gian trong index.css.
const PLAY_TIMES = {
  cloud: 4000,
  sun: 2400,
  star: 1200,
  flower: 1800,
  leaf: 2700,
  bubble: 1300,
  mailbox: 1600,
  asker: 1500,
  guest: 700,
}
const SHOOTING_STAR_TIME = 1100
const BREEZE_TIME = 2200 // hoa dưới mây rung trong lúc này
const SUNNY_TIME = 1950 // hoa nghiêng về phía mặt trời
const FALLING_LEAF_TIME = 2300
const FLOWER_BACK_TIME = 900 // hoa lắc khi vừa bay về
const MAILBOX_OPEN_TIME = 5000

const HOLD_TIME = 300 // ngón tay phải giữ yên bấy lâu mới kéo được, vuốt sớm hơn là cuộn trang
const HOLD_NO_OPEN_TIME = 600 // giữ quá mốc này rồi thả mà không kéo thì không mở hộp của ngày
const SULK_TIME = 4200 // bông bị kéo xa sẽ dỗi khoảng 4 giây
const MOUSE_DISTANCE = 6 // di xa hơn (px) thì là kéo, không phải chạm
const FINGER_DISTANCE = 10
const GUEST_HOLD_RADIUS = 24 // ngón tay giữ gần tâm con vật trong bán kính này thì cầm được con vật
const getSulkDistance = () => (window.innerWidth < 640 ? 120 : 190)

const isFlowerKind = (kind) => kind === 'day' || kind === 'asker' || kind === 'flower'

// Tìm đúng bông được chạm trong khóm. Chạm khoảng giữa thì lấy bông có tâm gần nhất.
function findTargetPlant(container, eventTarget, clientX, clientY) {
  if (!container) return null
  const direct = eventTarget?.closest?.('.stalk')
  if (direct && container.contains(direct)) return direct
  const directHead = eventTarget?.closest?.('.flower-head')
  if (directHead && container.contains(directHead)) return directHead
  const stalks = [...container.querySelectorAll('.stalk')]
  const list = stalks.length > 0 ? stalks : [...container.querySelectorAll('.flower-head')]
  if (list.length === 0) return null
  if (list.length === 1) return list[0]
  let best = list[0]
  let bestDist = Infinity
  for (const el of list) {
    const r = el.getBoundingClientRect()
    const dist = Math.hypot(r.left + r.width / 2 - clientX, r.top + r.height / 2 - clientY)
    if (dist < bestDist) {
      bestDist = dist
      best = el
    }
  }
  return best
}

function sulkPlant(plant, dx) {
  plant.style.setProperty('--away', dx > 0 ? '-11deg' : '11deg')
  plant.setAttribute('data-sulk', '')
  clearTimeout(plant.sulkTimer)
  plant.sulkTimer = setTimeout(() => plant.removeAttribute('data-sulk'), SULK_TIME)
}

function soothePlant(plant) {
  clearTimeout(plant.sulkTimer)
  plant.removeAttribute('data-sulk')
  play(plant, 1200)
}

const root = typeof document !== 'undefined' ? document.documentElement : null

// Đọc lại mỗi lần, vì người dùng có thể đổi cài đặt khi web đang mở.
export const isMotionReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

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
    if (element === document.body || element === root) continue
    const shape = element.closest('[data-play]')
    if (shape && isHidden(shape)) continue
    if (shape) return shape
    if (isCovering(element)) return null
  }
  return null
}

function getMiddle(element) {
  const { left, width } = element.getBoundingClientRect()
  return left + width / 2
}

// Làm mọi cây trên trang nghiêng trong một lúc. getAngle(cây) trả về góc nghiêng, reason là 'sun' hoặc 'wind'.
function leanPlants(getAngle, reason, time) {
  const plants = [...document.querySelectorAll('.stalk')]
  const angles = plants.map(getAngle) // đo hết rồi mới đổi, để trình duyệt không phải đo lại từng cây
  plants.forEach((plant, index) => {
    plant.style.setProperty('--lean', `${angles[index]}deg`)
    plant.setAttribute('data-lean', reason)
    clearTimeout(plant.leanTimer)
    plant.leanTimer = setTimeout(() => plant.removeAttribute('data-lean'), time)
  })
}

// Mây nhún làm các cây ở phía dưới rung nhẹ theo.
function shakePlantsUnder(cloud) {
  const { left, right, top } = cloud.querySelector('.cloud-body').getBoundingClientRect()
  for (const plant of document.querySelectorAll('.stalk')) {
    const middle = getMiddle(plant)
    if (middle < left - 20 || middle > right + 20 || plant.getBoundingClientRect().top < top) continue
    plant.setAttribute('data-breeze', '')
    setTimeout(() => plant.removeAttribute('data-breeze'), BREEZE_TIME)
  }
}

// Lá rụng là một bản sao rơi phía trước trang sổ. Phải gọi trước play(), vì lúc mọc lại chiếc lá thật nhỏ về 0.
function dropLeaf(shape) {
  const { a, b, c, d, e, f } = shape.getScreenCTM()
  const leaf = cloneWithColors(shape.querySelector('.sunken-leaf'))
  leaf.setAttribute('transform', `matrix(${a} ${b} ${c} ${d} 0 0)`)
  const falling = createOverlay('falling-leaf', leaf)
  falling.style.left = `${e}px`
  falling.style.top = `${f}px`
  shape.closest('main').append(falling) // nằm trong trang, nên sang trang khác là mất luôn
  setTimeout(() => falling.remove(), FALLING_LEAF_TIME)
}

// Mở hoặc đóng cửa hòm thư. Chưa biết số thư (không có data-ready) thì không mở, để không báo sai là trống.
function toggleMailbox(mailbox) {
  clearTimeout(mailbox.closeTimer)
  if (!mailbox.hasAttribute('data-ready')) return
  if (mailbox.toggleAttribute('data-open')) {
    mailbox.closeTimer = setTimeout(() => mailbox.removeAttribute('data-open'), MAILBOX_OPEN_TIME)
  }
}

let starCount = 0

function touchShape(shape) {
  const kind = shape.dataset.play
  if (kind === 'mailbox') toggleMailbox(shape) // có thông tin số thư, nên "Giảm chuyển động" vẫn mở
  if (isMotionReduced() || shape.hasAttribute('data-playing')) return
  if (kind === 'leaf') dropLeaf(shape)
  play(shape, PLAY_TIMES[kind])
  if (kind === 'cloud') shakePlantsUnder(shape)
  if (kind === 'guest') shape.dispatchEvent(new Event('guest-touch', { bubbles: true })) // guestFlight.js cho khách bay
  if (kind === 'sun') {
    const sunMiddle = getMiddle(shape)
    leanPlants((plant) => (getMiddle(plant) < sunMiddle ? 10 : -10), 'sun', SUNNY_TIME)
  }
  if (kind === 'star') {
    starCount += 1
    if (starCount % 3 === 0) play(document.querySelector('.shooting-star'), SHOOTING_STAR_TIME)
  }
}

// Bắt đầu nghe, gọi một lần trong App.jsx. Trả về hàm để thôi nghe.
export function startScenePlay() {
  // Lần nhấn đang diễn ra: { shape, kind, x, y, isFinger, hasDragged, hasMoved, timer }.
  // kind là loại hình, hoặc 'day' khi nhấn vào cây của một ngày (đó là nút thật, không phải hình trong nền).
  let press = null
  let guestDragging = false
  let skipClick = false // bỏ cú bấm mà trình duyệt tạo ra ngay sau lần kéo
  let mouse = null // vị trí chuột mới nhất
  let lastMouseX = 0
  let hovered = null // hình đang có chuột ở trên
  let hoveredPlant = null // bông hoa cụ thể đang có chuột ở trên
  let frame = 0

  const isAnyDragging = () => isDragging() || guestDragging

  function canDragGuest(shape) {
    return !shape.closest('[data-asleep]') && !shape.closest('[data-scene-paused="true"]')
  }

  function canDragShape(shape, kind) {
    return kind === 'guest' ? canDragGuest(shape) : canDrag(kind)
  }

  function isBlockedForGuestHold(x, y) {
    if (document.querySelector('dialog[open]')) return true
    for (const element of document.elementsFromPoint(x, y)) {
      if (element === document.body || element === root) continue
      // Đã đi qua lớp trên cùng và chạm tới chính con vật, hoa hoặc lớp nền trời (.scene): không có nút/hộp nào che.
      if (element.closest('[data-play="guest"], .day-button, .scene')) return false
      if (element.closest('a, button, input, textarea, label, dialog, [contenteditable="true"], nav, aside, .guide-portal')) {
        return true
      }
      if (!(element instanceof SVGElement) && !/(, 0\)|\/ 0\)|transparent)$/.test(getComputedStyle(element).backgroundColor)) {
        return true
      }
    }
    return false
  }

  function findNearGuest(x, y) {
    if (isBlockedForGuestHold(x, y)) return null
    let best = null
    let bestDist = GUEST_HOLD_RADIUS
    for (const shape of document.querySelectorAll('[data-play="guest"]')) {
      if (!canDragGuest(shape) || isHidden(shape)) continue
      const rect = shape.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) continue
      const dist = Math.hypot(rect.left + rect.width / 2 - x, rect.top + rect.height / 2 - y)
      if (dist <= bestDist) {
        bestDist = dist
        best = shape
      }
    }
    return best
  }

  function endPress() {
    clearTimeout(press?.timer)
    press?.plant?.removeAttribute('data-hold')
    press = null
    root.removeAttribute('data-holding')
    root.removeAttribute('data-dragging')
  }

  function cancelPress() {
    if (guestDragging && press?.shape) {
      guestDragging = false
      press.shape.dispatchEvent(new CustomEvent('guest-drag-cancel', { bubbles: true }))
    }
    cancelDrag()
    endPress()
  }

  function handleFingerHold() {
    if (!press) return
    const nearGuest = findNearGuest(press.curX, press.curY)
    if (nearGuest) {
      press.plant?.removeAttribute('data-hold')
      press.shape = nearGuest
      press.kind = 'guest'
      press.plant = null
      beginDrag()
      return
    }
    if (isFlowerKind(press.kind) && press.plant && !isMotionReduced() && !press.shape.closest('dialog')) {
      press.readyToDrag = true
      press.plant.setAttribute('data-hold', '')
      return
    }
    beginDrag()
  }

  function beginDrag() {
    const { shape, kind, plant } = press
    if (!shape || !kind || isMotionReduced() || !canDragShape(shape, kind) || shape.closest('dialog')) return false
    if (kind === 'guest') {
      const detail = { startX: press.x, startY: press.y, clientX: press.curX, clientY: press.curY, accepted: false }
      shape.dispatchEvent(new CustomEvent('guest-drag-start', { bubbles: true, detail }))
      if (!detail.accepted) return false
      guestDragging = true
      press.hasDragged = true
      root.setAttribute('data-dragging', '')
      return true
    }
    if (isFlowerKind(kind) && plant) {
      plant.removeAttribute('data-hold')
      clearTimeout(plant.sulkTimer)
      plant.removeAttribute('data-sulk')
    }
    const onReturn = ({ maxDist, dx, plant: returnedPlant } = {}) => {
      if (isFlowerKind(kind) && returnedPlant && !isMotionReduced() && maxDist > getSulkDistance()) {
        sulkPlant(returnedPlant, dx)
      } else {
        play(returnedPlant ?? shape, FLOWER_BACK_TIME)
      }
    }
    if (!startDrag(kind, shape, { plant, onReturn, leanPlants })) return false
    press.hasDragged = true
    root.setAttribute('data-dragging', '')
    if (kind === 'day') shape.dispatchEvent(new Event('flower-drag', { bubbles: true })) // khách đậu trên hoa bay đi
    return true
  }

  function handleDown(event) {
    if (!event.isPrimary) return cancelPress() // ngón tay thứ hai
    cancelPress()
    skipClick = false
    if (event.button !== 0 || isTyping()) return

    const isFinger = event.pointerType !== 'mouse'
    const day = event.target.closest('.day-button')
    const hitDay = day && day.querySelector('.stalk') ? day : null
    const shape = hitDay ?? findShape(event.clientX, event.clientY)
    if (!shape && (!isFinger || !findNearGuest(event.clientX, event.clientY))) return // không có hình, hoặc đất trống và ngày chưa tới

    const kind = hitDay ? 'day' : (shape?.dataset.play ?? null)
    const plant = isFlowerKind(kind) ? findTargetPlant(shape, event.target, event.clientX, event.clientY) : null

    press = {
      shape,
      kind,
      plant,
      x: event.clientX,
      y: event.clientY,
      curX: event.clientX,
      curY: event.clientY,
      isFinger,
      downTime: performance.now(),
      readyToDrag: false,
    }
    root.setAttribute('data-holding', '') // tạm tắt chọn chữ
    if (isFinger) press.timer = setTimeout(handleFingerHold, HOLD_TIME)
  }

  function handleMove(event) {
    if (event.isPrimary && press) movePress(event)
    if (event.pointerType !== 'mouse' || isAnyDragging()) return
    mouse = { x: event.clientX, y: event.clientY }
    if (!frame) frame = requestAnimationFrame(updateHover) // tối đa một lần mỗi khung hình
  }

  function movePress(event) {
    press.curX = event.clientX
    press.curY = event.clientY
    // Nút chuột đã nhả ở ngoài cửa sổ, hoặc kéo đã tự kết thúc.
    if (
      (!press.isFinger && event.buttons === 0) ||
      (press.hasDragged && !isAnyDragging()) ||
      (guestDragging && (!press.shape.isConnected || !root.hasAttribute('data-dragging')))
    ) {
      return cancelPress()
    }

    const dx = event.clientX - press.x
    const dy = event.clientY - press.y
    const dist = Math.hypot(dx, dy)
    if (!press.hasDragged) {
      if (press.isFinger && !press.readyToDrag) {
        // Ngón tay đi trước khi giữ đủ lâu là đang cuộn trang hoặc quay cảnh.
        if (dist > FINGER_DISTANCE) return endPress()
        return
      }
      if (dist <= MOUSE_DISTANCE) return
      press.hasMoved = true
      if (isMotionReduced()) return endPress()
      // Hoa còn đang bay về thì chưa kéo được, nhưng vẫn là kéo, nên lúc thả không tính là bấm.
      beginDrag()
    } else if (dist > MOUSE_DISTANCE) {
      press.hasMoved = true
    }
    if (press.hasDragged) {
      if (press.kind === 'guest') {
        press.shape.dispatchEvent(
          new CustomEvent('guest-drag-move', {
            bubbles: true,
            detail: { clientX: event.clientX, clientY: event.clientY },
          }),
        )
      } else {
        moveDrag(dx, dy, event.clientX, event.clientY)
      }
    }
  }

  function handleUp(event) {
    if (!event.isPrimary || !press) return
    const { shape, kind, plant, hasDragged, hasMoved, isFinger, downTime } = press
    const wasStopped = hasDragged && !isAnyDragging()

    if (hasMoved) {
      if (kind === 'guest' && guestDragging) {
        guestDragging = false
        shape.dispatchEvent(
          new CustomEvent('guest-drag-end', {
            bubbles: true,
            detail: { clientX: event.clientX, clientY: event.clientY },
          }),
        )
      } else {
        dropDrag()
      }
      skipClick = true
      setTimeout(() => (skipClick = false), 60)
    }
    cancelPress()
    if (wasStopped || hasMoved) return

    if (isFinger && isFlowerKind(kind) && performance.now() - downTime > HOLD_NO_OPEN_TIME) {
      skipClick = true
      setTimeout(() => (skipClick = false), 60)
      return
    }
    if (isFlowerKind(kind) && plant?.hasAttribute('data-sulk')) {
      soothePlant(plant)
      skipClick = true
      setTimeout(() => (skipClick = false), 60)
      return
    }

    if (kind && kind !== 'day') touchShape(shape)
    // Giữ lâu rồi thả thì có trình duyệt không tạo cú bấm, nên tự bấm. Có tạo thêm thì useDayTouch.js bỏ qua.
    else if (kind === 'day' && hasDragged) shape.click()
  }

  // Trình duyệt báo hủy khi người dùng đang vuốt để cuộn trang.
  function handleCancel(event) {
    if (event.isPrimary) cancelPress()
  }

  function handleHidden() {
    if (document.hidden) cancelPress()
  }

  function updateHover() {
    frame = 0
    const blocked = isTyping() || isMotionReduced()
    const shape = blocked ? null : findShape(mouse.x, mouse.y)
    let nextPlant = null
    if (!blocked) {
      const topEl = document.elementsFromPoint(mouse.x, mouse.y).find((el) => el !== document.body && el !== root)
      const dayBtn = topEl?.closest?.('.day-button')
      if (dayBtn && dayBtn.querySelector('.stalk') && !dayBtn.closest('dialog')) {
        nextPlant = findTargetPlant(dayBtn, topEl, mouse.x, mouse.y)
      } else if (shape && isFlowerKind(shape.dataset.play) && !shape.closest('dialog')) {
        nextPlant = findTargetPlant(shape, topEl, mouse.x, mouse.y)
      }
    }
    if (nextPlant !== hoveredPlant) {
      hoveredPlant?.removeAttribute('data-stalk-hover')
      nextPlant?.setAttribute('data-stalk-hover', '')
      hoveredPlant = nextPlant
    }
    if (shape?.dataset.play === 'leaf') bendLeaves(mouse.x, mouse.y, mouse.x - lastMouseX)
    lastMouseX = mouse.x
    if (shape === hovered && !hoveredPlant) return
    if (shape !== hovered) {
      hovered?.removeAttribute('data-hover')
      shape?.setAttribute('data-hover', '')
      hovered = shape
    }
    root.toggleAttribute(
      'data-grab',
      Boolean(hoveredPlant || (shape && canDragShape(shape, shape.dataset.play) && !shape.closest('dialog'))),
    )
  }

  // BỐN CHỖ CHẶN TRÌNH DUYỆT
  // 1. Chặn cuộn trang, chỉ khi đang thật sự kéo một hình (hoặc đã giữ tay chờ kéo bông hoa).
  function handleTouchMove(event) {
    if ((isAnyDragging() || press?.readyToDrag) && event.cancelable) event.preventDefault()
  }
  // 2. Bỏ cú bấm ngay sau lần kéo, để không mở hộp của ngày hay sang trang viết.
  function handleClick(event) {
    if (!skipClick) return
    skipClick = false
    event.preventDefault()
    event.stopPropagation()
  }
  // 3. Mầm hôm nay là đường dẫn, trình duyệt có thể tự kéo đường dẫn đó đi.
  function handleNativeDrag(event) {
    if (press) event.preventDefault()
  }
  // 4. Giữ ngón tay lâu trên hình thì không hiện menu của trình duyệt.
  function handleContextMenu(event) {
    if (press?.isFinger) event.preventDefault()
  }

  // capture: chạy trước các phần khác của web, để thấy trang đúng như lúc người dùng nhấn xuống.
  const passive = { passive: true, capture: true }
  const active = { passive: false, capture: true }
  const listeners = [
    [document, 'pointerdown', handleDown, passive],
    [document, 'pointermove', handleMove, passive],
    [document, 'pointerup', handleUp, passive],
    [document, 'pointercancel', handleCancel, passive],
    [document, 'visibilitychange', handleHidden, passive],
    [window, 'resize', cancelPress, passive],
    [document, 'touchmove', handleTouchMove, active],
    [document, 'click', handleClick, active],
    [document, 'dragstart', handleNativeDrag, active],
    [document, 'contextmenu', handleContextMenu, active],
  ]
  for (const [target, name, handler, options] of listeners) target.addEventListener(name, handler, options)

  return () => {
    cancelAnimationFrame(frame)
    cancelPress()
    for (const [target, name, handler, options] of listeners) target.removeEventListener(name, handler, options)
  }
}
