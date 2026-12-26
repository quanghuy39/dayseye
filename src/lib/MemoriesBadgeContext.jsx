// Giữ trạng thái hiển thị trên mục Kỷ niệm ở Sidebar và BottomNav:
//   - writtenCount < 30: hiện "12/30".
//   - writtenCount >= 30 và có bài "Ngày này" chưa mở /ky-niem trong ngày: hiện chấm đỏ.
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { getLookbackEntries, getWrittenDays } from './entries.js'
import { getMemoriesSeenDay, markMemoriesSeen, MEMORIES_OPEN_DAYS } from './memories.js'

const MemoriesBadgeContext = createContext({
  writtenCount: null,
  hasUnseenLookback: false,
  markSeen: () => {},
  refresh: () => {},
})

export function useMemoriesBadge() {
  return useContext(MemoriesBadgeContext)
}

export function MemoriesBadgeProvider({ today, children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [writtenCount, setWrittenCount] = useState(null)
  const [hasUnseenLookback, setHasUnseenLookback] = useState(false)
  const [tick, setTick] = useState(0)

  const refresh = useCallback(() => setTick((n) => n + 1), [])

  const markSeen = useCallback(() => {
    if (!userId) return
    markMemoriesSeen(userId, today)
    setHasUnseenLookback(false)
  }, [userId, today])

  useEffect(() => {
    if (!userId) {
      setWrittenCount(null)
      setHasUnseenLookback(false)
      return undefined
    }
    let ignore = false
    getWrittenDays()
      .then(async (data) => {
        if (ignore) return
        const count = (data?.written ?? []).length
        setWrittenCount(count)
        if (count < MEMORIES_OPEN_DAYS) {
          setHasUnseenLookback(false)
          return
        }
        if (getMemoriesSeenDay(userId) === today) {
          setHasUnseenLookback(false)
          return
        }
        try {
          const list = await getLookbackEntries(today)
          if (!ignore) setHasUnseenLookback(list.length > 0)
        } catch {
          if (!ignore) setHasUnseenLookback(false)
        }
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [userId, today, tick])

  return (
    <MemoriesBadgeContext value={{ writtenCount, hasUnseenLookback, markSeen, refresh }}>
      {children}
    </MemoriesBadgeContext>
  )
}
