// Hook gọi onReturn mỗi khi người dùng quay lại tab, để tải lại dữ liệu vừa đổi ở máy khác.
import { useEffect } from 'react'

export function useTabReturn(onReturn) {
  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'visible') onReturn()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  })
}
