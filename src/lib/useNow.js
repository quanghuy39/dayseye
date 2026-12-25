// Hook trả về giờ hiện tại, tự cập nhật mỗi phút và khi người dùng quay lại tab.
import { useEffect, useState } from 'react'

export function useNow() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const update = () => setNow(new Date())
    const timer = setInterval(update, 60 * 1000)
    // Khi tab bị ẩn, trình duyệt có thể tạm dừng bộ đếm, nên cập nhật lại lúc quay về.
    document.addEventListener('visibilitychange', update)

    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return now
}
