// Các thư đã đến ngày mà chưa mở, dùng chung cho sidebar, menu dưới và trang chủ.
// Tự tải lại khi sang ngày mới và khi quay lại tab. Mở, xóa, khôi phục thư xong thì gọi reloadDueLetters().
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { getDueLetters } from './letters.js'

const DueLettersContext = createContext(null)

export function useDueLetters() {
  return useContext(DueLettersContext)
}

export function DueLettersProvider({ today, children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [due, setDue] = useState({ userId: null, ids: [] })

  // Lỗi thì giữ số cũ, vì đây chỉ là phần báo thêm.
  const reloadDueLetters = useCallback(() => {
    if (userId) {
      getDueLetters(today).then((letters) => setDue({ userId, ids: letters.map((letter) => letter.id) }), () => {})
    }
  }, [userId, today])

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'visible') reloadDueLetters()
    }
    reloadDueLetters()
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [reloadDueLetters])

  // Không hiện số thư của người vừa đăng xuất.
  const dueIds = due.userId === userId ? due.ids : []
  return <DueLettersContext value={{ dueIds, reloadDueLetters }}>{children}</DueLettersContext>
}
