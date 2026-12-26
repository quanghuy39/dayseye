// Hook điều khiển chuyển cảnh mượt giữa "Tháng này" và "Khu vườn" ở trang chủ:
//   - Hai cảnh nằm cạnh nhau trong trackRef; kéo ngang thì cả hai trượt theo ngón tay bằng translate3d.
//   - Chỉ ghi transform trực tiếp trong requestAnimationFrame, không gọi setState mỗi lần ngón tay di chuyển.
//   - Thả tay: qua 1/4 chiều rộng hoặc hất nhanh thì trượt nốt sang cảnh kia, chưa đủ thì trượt về (~0,3 giây).
//   - Bấm nút, dấu chấm, nút quay lại của trình duyệt cũng trượt cùng kiểu; bật "Giảm chuyển động" thì đổi ngay.
//   - Trượt xong thì bỏ transform/transition để các phần tử position: fixed bên trong nằm đúng chỗ.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { isMotionReduced } from './scenePlay.js'

const LOCK_DISTANCE = 10 // phải đi ít nhất 10px mới quyết định khóa hướng ngang hay để cuộn dọc
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const BASE_MS = 300
const RUBBER_MAX = 64
const RUBBER_FACTOR = 0.22

function readTranslateX(el) {
  const value = getComputedStyle(el).transform
  if (!value || value === 'none') return 0
  return new window.DOMMatrix(value).m41
}

function suppressNextClick() {
  const block = (event) => {
    event.preventDefault()
    event.stopPropagation()
  }
  document.addEventListener('click', block, { capture: true, once: true })
  setTimeout(() => document.removeEventListener('click', block, { capture: true }), 400)
}

function computeVelocity(samples) {
  if (samples.length < 2) return 0
  const last = samples[samples.length - 1]
  let first = samples[0]
  for (let i = samples.length - 2; i >= 0; i--) {
    if (last.t - samples[i].t <= 100) first = samples[i]
    else break
  }
  const dt = last.t - first.t
  if (dt <= 0) return 0
  return (last.x - first.x) / dt
}

export function useSwipeView({
  view,
  trackRef,
  monthRef,
  gardenRef,
  onCommit,
  onNeedGarden,
  onSwipeToGardenStart,
}) {
  const [settledView, setSettledView] = useState(view)
  const [displayView, setDisplayView] = useState(view)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const settledRef = useRef(view)
  settledRef.current = settledView
  const animTargetRef = useRef(view) // cảnh đích khi đang chạy transition
  const animatingRef = useRef(false)
  const endTimerRef = useRef(0)
  const endHandlerRef = useRef(null)
  const startRafRef = useRef(0)
  const onCommitRef = useRef(onCommit)
  onCommitRef.current = onCommit
  const onNeedGardenRef = useRef(onNeedGarden)
  onNeedGardenRef.current = onNeedGarden
  const onSwipeToGardenStartRef = useRef(onSwipeToGardenStart)
  onSwipeToGardenStartRef.current = onSwipeToGardenStart

  const showBothPanels = () => {
    if (monthRef.current) monthRef.current.style.visibility = 'visible'
    if (gardenRef.current) gardenRef.current.style.visibility = 'visible'
  }

  const clearTransitionWait = () => {
    clearTimeout(endTimerRef.current)
    endTimerRef.current = 0
    const track = trackRef.current
    if (track && endHandlerRef.current) {
      track.removeEventListener('transitionend', endHandlerRef.current)
    }
    endHandlerRef.current = null
    cancelAnimationFrame(startRafRef.current)
    startRafRef.current = 0
  }

  const finishTransition = (targetView) => {
    clearTransitionWait()
    animatingRef.current = false
    animTargetRef.current = targetView
    settledRef.current = targetView
    setSettledView(targetView)
    setDisplayView(targetView)
    setIsTransitioning(false)
  }

  const animateTo = (targetX, targetView, durationMs) => {
    const track = trackRef.current
    if (!track) {
      finishTransition(targetView)
      return
    }
    clearTransitionWait()
    showBothPanels()
    animatingRef.current = true
    animTargetRef.current = targetView
    setIsTransitioning(true)

    const ms = Math.max(120, Math.round(durationMs))
    track.style.willChange = 'transform'
    track.style.transition = `transform ${ms}ms ${EASE}`
    track.style.transform = `translate3d(${targetX}px, 0, 0)`

    const onEnd = (event) => {
      if (event.target !== track || event.propertyName !== 'transform') return
      finishTransition(targetView)
    }
    endHandlerRef.current = onEnd
    track.addEventListener('transitionend', onEnd)
    endTimerRef.current = setTimeout(() => finishTransition(targetView), ms + 80)
  }

  // Trượt xong thì bỏ transform/transition/will-change và ẩn visibility của panel không xem.
  useLayoutEffect(() => {
    if (isTransitioning) return
    const track = trackRef.current
    if (track) {
      track.style.transition = ''
      track.style.transform = ''
      track.style.willChange = ''
    }
    if (monthRef.current) {
      monthRef.current.style.visibility = settledView === 'month' ? 'visible' : 'hidden'
    }
    if (gardenRef.current) {
      gardenRef.current.style.visibility = settledView === 'garden' ? 'visible' : 'hidden'
    }
  }, [settledView, isTransitioning, trackRef, monthRef, gardenRef])

  // Dọn dẹp khi rời trang chủ.
  useEffect(() => () => clearTransitionWait(), [])

  // Đổi cảnh từ nút "Tháng này" / "Khu vườn", dấu chấm hoặc nút quay lại của trình duyệt.
  useEffect(() => {
    const track = trackRef.current
    if (animatingRef.current && animTargetRef.current === view) return
    if (!animatingRef.current && settledRef.current === view) {
      setDisplayView(view)
      return
    }

    setDisplayView(view)
    if (view === 'garden') onNeedGardenRef.current?.()

    if (isMotionReduced() || !track) {
      finishTransition(view)
      return
    }

    const width = track.clientWidth || window.innerWidth
    const base = settledRef.current
    const targetX = view === base ? 0 : view === 'garden' ? -width : width
    const currentX = readTranslateX(track)

    clearTransitionWait()
    showBothPanels()
    animatingRef.current = true
    setIsTransitioning(true)
    track.style.transition = 'none'
    track.style.transform = `translate3d(${currentX}px, 0, 0)`

    // Đợi 1 khung hình để panel mới dựng xong và vị trí khởi đầu được vẽ trước khi chạy transition.
    startRafRef.current = requestAnimationFrame(() => {
      startRafRef.current = 0
      const dist = Math.abs(targetX - currentX)
      const ms = dist > 0 ? Math.max(170, Math.min(BASE_MS, BASE_MS * (dist / width))) : BASE_MS
      animateTo(targetX, view, ms)
    })
  }, [view])

  // Nghe vuốt ngang trên cảm ứng.
  useEffect(() => {
    let gesture = null // { x0, y0, baseOffset, locked, inPan, atLeftEdge, samples, offset, wasDragging }
    let rafId = 0

    const applyOffset = () => {
      rafId = 0
      if (!gesture || !gesture.locked || !trackRef.current) return
      trackRef.current.style.transform = `translate3d(${gesture.offset}px, 0, 0)`
    }

    const scheduleOffset = () => {
      if (!rafId) rafId = requestAnimationFrame(applyOffset)
    }

    const cancelGestureAndSnapBack = () => {
      if (!gesture) return
      const wasLocked = gesture.locked
      gesture = null
      cancelAnimationFrame(rafId)
      rafId = 0
      if (wasLocked) animateTo(0, settledRef.current, BASE_MS)
    }

    function onTouchStart(event) {
      if (event.touches.length !== 1) {
        if (gesture?.locked) cancelGestureAndSnapBack()
        else gesture = null
        return
      }
      if (document.querySelector('dialog[open]')) {
        gesture = null
        return
      }
      const target = event.target
      const otherControl = target.closest?.('a, button')
      const isDayButton = Boolean(otherControl?.classList.contains('day-button'))
      if (
        document.documentElement.hasAttribute('data-dragging') ||
        target.closest?.('[data-swing], input, textarea, dialog') ||
        (otherControl && !isDayButton)
      ) {
        gesture = null
        return
      }

      const track = trackRef.current
      let baseOffset = 0
      if (animatingRef.current && track) {
        baseOffset = readTranslateX(track)
        clearTransitionWait()
        track.style.transition = 'none'
        track.style.transform = `translate3d(${baseOffset}px, 0, 0)`
      }

      const panEl = target.closest?.('[data-big-garden-pan="true"]')
      const touch = event.touches[0]
      gesture = {
        x0: touch.clientX,
        y0: touch.clientY,
        baseOffset,
        locked: false,
        inPan: Boolean(panEl),
        atLeftEdge: panEl ? panEl.scrollLeft <= 2 : true,
        samples: [{ x: touch.clientX, t: performance.now() }],
        offset: baseOffset,
        wasDragging: false,
      }
    }

    function onTouchMove(event) {
      if (!gesture) return
      if (event.touches.length !== 1) {
        cancelGestureAndSnapBack()
        return
      }
      if (document.documentElement.hasAttribute('data-dragging')) {
        gesture.wasDragging = true
        if (gesture.locked) cancelGestureAndSnapBack()
        else gesture = null
        return
      }

      const touch = event.touches[0]
      const dx = touch.clientX - gesture.x0
      const dy = touch.clientY - gesture.y0

      if (!gesture.locked) {
        if (Math.hypot(dx, dy) < LOCK_DISTANCE) return
        if (Math.abs(dx) <= Math.abs(dy) * 1.2) {
          // Rõ ràng là cuộn dọc hoặc chéo → bỏ qua để trang cuộn bình thường.
          gesture = null
          return
        }
        if (gesture.inPan && !(dx > 0 && gesture.atLeftEdge)) {
          // Trong khu vườn lướt ngang: chỉ kéo về "Tháng này" khi bắt đầu ở sát mép trái và vuốt sang phải.
          gesture = null
          return
        }
        if (isMotionReduced()) {
          gesture.locked = true
          return
        }
        gesture.locked = true
        const track = trackRef.current
        if (track) {
          track.style.willChange = 'transform'
          track.style.transition = 'none'
        }
        onNeedGardenRef.current?.()
        if (settledRef.current === 'month' && dx < 0) {
          onSwipeToGardenStartRef.current?.()
        }
        showBothPanels()
        setIsTransitioning(true)
      }

      if (event.cancelable) event.preventDefault()
      if (isMotionReduced()) return

      const now = performance.now()
      gesture.samples.push({ x: touch.clientX, t: now })
      if (gesture.samples.length > 8) gesture.samples.shift()

      const width = trackRef.current?.clientWidth || window.innerWidth
      const base = settledRef.current
      let raw = gesture.baseOffset + dx

      // Kéo quá mép ngoài cùng (không còn cảnh nào): chỉ nhích ít (rubber band).
      if (base === 'month') {
        if (raw > 0) raw = Math.min(RUBBER_MAX, raw * RUBBER_FACTOR)
        else raw = Math.max(-width, raw)
      } else {
        if (raw < 0) raw = Math.max(-RUBBER_MAX, raw * RUBBER_FACTOR)
        else raw = Math.min(width, raw)
      }

      gesture.offset = raw
      scheduleOffset()
    }

    function onTouchEnd() {
      if (!gesture) return
      const g = gesture
      gesture = null
      cancelAnimationFrame(rafId)
      rafId = 0

      if (!g.locked || g.wasDragging) return
      suppressNextClick()

      const base = settledRef.current
      const opposite = base === 'month' ? 'garden' : 'month'
      const width = trackRef.current?.clientWidth || window.innerWidth
      const vx = computeVelocity(g.samples)
      const moved = g.offset - g.baseOffset
      const towardNext = base === 'month' ? -g.offset : g.offset
      const flickToward = base === 'month' ? vx < -0.45 && moved < -24 : vx > 0.45 && moved > 24
      const shouldSwitch = towardNext >= width * 0.25 || flickToward

      if (isMotionReduced()) {
        if (shouldSwitch) {
          setDisplayView(opposite)
          finishTransition(opposite)
          onCommitRef.current?.(opposite, true)
        } else {
          finishTransition(base)
        }
        return
      }

      if (shouldSwitch) {
        const targetX = base === 'month' ? -width : width
        const remain = Math.abs(targetX - g.offset)
        const fast = Math.abs(vx) > 0.5
        const ms = fast
          ? Math.max(170, Math.min(260, BASE_MS * (remain / width) * 0.9 + 50))
          : Math.max(180, Math.min(BASE_MS, BASE_MS * (remain / width) + 40))
        setDisplayView(opposite)
        animateTo(targetX, opposite, ms)
        onCommitRef.current?.(opposite, true)
      } else {
        const remain = Math.abs(g.offset)
        const ms = Math.max(160, Math.min(BASE_MS, BASE_MS * (remain / width) + 50))
        animateTo(0, base, ms)
      }
    }

    function onTouchCancel() {
      cancelGestureAndSnapBack()
    }

    function onVisibilityChange() {
      if (document.hidden && gesture?.locked) cancelGestureAndSnapBack()
    }

    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchmove', onTouchMove, { passive: false })
    document.addEventListener('touchend', onTouchEnd, { passive: true })
    document.addEventListener('touchcancel', onTouchCancel, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      cancelAnimationFrame(rafId)
      document.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('touchend', onTouchEnd)
      document.removeEventListener('touchcancel', onTouchCancel)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [trackRef, monthRef, gardenRef])

  return { settledView, displayView, isTransitioning }
}
