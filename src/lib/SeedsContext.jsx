// Giữ số hạt giống dùng chung cho sidebar, khu vườn lớn, cửa hàng và ao sen.
// Làm giống DueLettersContext.jsx: tự tải khi đổi tài khoản hoặc quay lại tab.
// Lỗi thì giữ giá trị cũ (chưa tải được là null, giao diện hiện "–").
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { collectSeeds } from './seeds.js'

const SeedsContext = createContext(null)

export function useSeeds() {
  return useContext(SeedsContext)
}

export function SeedsProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [state, setState] = useState({ userId: null, total: null })

  const setSeeds = useCallback(
    (next) => {
      if (!userId) return
      setState((old) => ({
        userId,
        total: typeof next === 'function' ? next(old.userId === userId ? old.total : null) : next,
      }))
    },
    [userId],
  )

  const reloadSeeds = useCallback(async () => {
    if (!userId) return null
    try {
      const res = await collectSeeds()
      if (typeof res?.total === 'number') {
        setState({ userId, total: res.total })
      }
      return res
    } catch {
      return null
    }
  }, [userId])

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'visible') reloadSeeds()
    }
    reloadSeeds()
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [reloadSeeds])

  const seeds = state.userId === userId ? state.total : null
  return <SeedsContext value={{ seeds, setSeeds, reloadSeeds }}>{children}</SeedsContext>
}
