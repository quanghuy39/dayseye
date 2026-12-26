// Hook nghe thao tác vuốt ngang trên màn hình cảm ứng để đổi giữa cảnh "Tháng này" và "Khu vườn".
// Cho phép vuốt bắt đầu từ bông hoa (.day-button), mây, mặt trời hoặc khoảng trống;
// bỏ qua khi vuốt chéo/dọc, khi đang thật sự kéo hình (data-dragging), hoặc từ xích đu/nút khác/ô chữ/hộp thoại.
// Riêng khi cảnh "Khu vườn" đang lướt ngang được (data-big-garden-pan): chỉ khi ngón tay đặt xuống lúc
// cảnh đang ở sát mép trái (scrollLeft <= 2) và vuốt sang phải thì mới quay về "Tháng này".
import { useEffect } from 'react'

export function useSwipeView({ onNext, onPrev }) {
  useEffect(() => {
    let start = null
    let wasDragging = false

    function onTouchStart(event) {
      if (event.touches.length !== 1) {
        start = null
        wasDragging = false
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
        start = null
        wasDragging = false
        return
      }
      const panEl = target.closest?.('[data-big-garden-pan="true"]')
      const touch = event.touches[0]
      start = {
        x: touch.clientX,
        y: touch.clientY,
        inPan: Boolean(panEl),
        atLeftEdge: panEl ? panEl.scrollLeft <= 2 : true,
      }
      wasDragging = false
    }

    function onTouchMove() {
      if (start && document.documentElement.hasAttribute('data-dragging')) {
        wasDragging = true
      }
    }

    function suppressNextClick() {
      const block = (event) => {
        event.preventDefault()
        event.stopPropagation()
      }
      document.addEventListener('click', block, { capture: true, once: true })
      setTimeout(() => document.removeEventListener('click', block, { capture: true }), 400)
    }

    function onTouchEnd(event) {
      if (!start || event.changedTouches.length !== 1) return
      const touch = event.changedTouches[0]
      const dx = touch.clientX - start.x
      const dy = touch.clientY - start.y
      const { inPan, atLeftEdge } = start
      const dragged = wasDragging || document.documentElement.hasAttribute('data-dragging')
      start = null
      wasDragging = false
      if (dragged) return
      // Phải vuốt ngang rõ rệt mới chuyển cảnh.
      if (Math.abs(dx) < 56 || Math.abs(dx) <= Math.abs(dy) * 1.8) return
      if (inPan) {
        // Đang trong khu vườn lướt ngang: vuốt sang trái chỉ để lướt tiếp;
        // vuốt sang phải chỉ về "Tháng này" khi bắt đầu từ sát mép trái.
        if (dx > 0 && atLeftEdge) {
          suppressNextClick()
          onPrev()
        }
        return
      }
      suppressNextClick()
      if (dx < 0) onNext()
      else onPrev()
    }

    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchmove', onTouchMove, { passive: true })
    document.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      document.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('touchend', onTouchEnd)
    }
  }, [onNext, onPrev])
}
