// Theo dõi phần màn hình còn nhìn thấy, không tính bàn phím ảo của iPad và điện thoại.
// Kết quả ghi vào biến CSS --view-top, --view-height và thuộc tính data-keyboard trên thẻ <html>.
// Trang viết và hộp thoại dùng các biến này nên không bị bàn phím che.
import { useEffect } from 'react'

export function useViewport() {
  useEffect(() => {
    const view = window.visualViewport
    if (!view) return

    function update() {
      const root = document.documentElement
      // Đang phóng to bằng hai ngón tay thì bỏ qua, vì đó không phải bàn phím.
      if (view.scale > 1.05) return
      root.style.setProperty('--view-top', `${view.offsetTop}px`)
      root.style.setProperty('--view-height', `${view.height}px`)
      // Mất hơn 150px chiều cao thì chắc chắn là bàn phím đang mở.
      root.toggleAttribute('data-keyboard', window.innerHeight - view.height > 150)
    }

    update()
    view.addEventListener('resize', update)
    view.addEventListener('scroll', update)
    return () => {
      view.removeEventListener('resize', update)
      view.removeEventListener('scroll', update)
    }
  }, [])
}
