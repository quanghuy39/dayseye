// Hook nghe thao tác vuốt ngang trên màn hình cảm ứng để đổi giữa cảnh "Tháng này" và "Khu vườn".
// Bỏ qua khi vuốt chéo/dọc, khi đang kéo hình (scenePlay.js), hoặc khi bắt đầu từ xích đu/nút/hộp thoại.
import { useEffect } from 'react'

export function useSwipeView({ onNext, onPrev }) {
  useEffect(() => {
    let start = null

    function onTouchStart(event) {
      if (event.touches.length !== 1) {
        start = null
        return
      }
      const target = event.target
      if (
        document.documentElement.hasAttribute('data-dragging') ||
        document.documentElement.hasAttribute('data-holding') ||
        target.closest?.('[data-swing], a, button, input, textarea, dialog')
      ) {
        start = null
        return
      }
      const touch = event.touches[0]
      start = { x: touch.clientX, y: touch.clientY }
    }

    function onTouchEnd(event) {
      if (!start || event.changedTouches.length !== 1) return
      const touch = event.changedTouches[0]
      const dx = touch.clientX - start.x
      const dy = touch.clientY - start.y
      start = null
      if (
        document.documentElement.hasAttribute('data-dragging') ||
        document.documentElement.hasAttribute('data-holding')
      ) {
        return
      }
      // Phải vuốt ngang rõ rệt mới chuyển cảnh.
      if (Math.abs(dx) < 56 || Math.abs(dx) <= Math.abs(dy) * 1.8) return
      if (dx < 0) onNext()
      else onPrev()
    }

    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      document.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchend', onTouchEnd)
    }
  }, [onNext, onPrev])
}
