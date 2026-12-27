// Giữ bộ kiểm tra mở khóa 8 cảnh vật, hàng đợi hộp báo món mới và bộ đếm chạm hoa/táo.
// Không bao giờ mở hộp báo khi đang ở trang viết hoặc đang gõ trong ô nhập liệu.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import SceneryUnlockDialog from '../components/SceneryUnlockDialog.jsx'
import { useAuth } from './AuthContext.jsx'
import { getCharacters, unlockCharacters } from './characters.js'
import { getWrittenDays } from './entries.js'
import { getWateredDays } from './garden.js'
import { getEligibleScenery, SCENERY_KINDS } from './scenery.js'
import { getSpecialProgress } from './sceneryApi.js'
import { useSeeds } from './SeedsContext.jsx'
import { startTapCounter } from './tapCounter.js'

const SceneryContext = createContext(null)

export function useScenery() {
  return useContext(SceneryContext)
}

function isWriteRoute(pathname) {
  return (
    pathname === '/nhat-ky/viet' ||
    pathname === '/thu/viet' ||
    /^\/nhat-ky\/[^/]+\/sua$/.test(pathname)
  )
}

function isTyping() {
  const el = document.activeElement
  return Boolean(el && (el.matches?.('input, textarea') || el.isContentEditable))
}

export function SceneryProvider({ children }) {
  const { user } = useAuth()
  const { reloadSeeds } = useSeeds() ?? {}
  const location = useLocation()
  const navigate = useNavigate()
  const userId = user?.id

  const [pendingKinds, setPendingKinds] = useState([])
  const [canShow, setCanShow] = useState(false)
  const [progress, setProgress] = useState(null)
  const [wateredCount, setWateredCount] = useState(0)
  const [unlockTick, setUnlockTick] = useState(0)
  const checkingRef = useRef(false)

  const checkSceneryUnlock = useCallback(async () => {
    if (!userId || checkingRef.current) return []
    checkingRef.current = true
    try {
      const [chars, prog, written] = await Promise.all([
        getCharacters(),
        getSpecialProgress(),
        getWrittenDays(),
      ])
      const wateredDays = getWateredDays(written.on_time ?? [], written.late ?? [], written.saved ?? [])
      setProgress(prog)
      setWateredCount(wateredDays.length)

      const existing = new Set((chars ?? []).map((row) => row.kind))
      const eligible = getEligibleScenery({ wateredDays, progress: prog })
      const missing = eligible.filter((kind) => SCENERY_KINDS.has(kind) && !existing.has(kind))
      if (missing.length === 0) return []

      const added = await unlockCharacters(missing)
      const addedKinds = added.map((row) => row.kind).filter((kind) => SCENERY_KINDS.has(kind))
      if (addedKinds.length > 0) {
        await reloadSeeds?.()
        setUnlockTick((n) => n + 1)
        setPendingKinds((old) => {
          const seen = new Set(old)
          return [...old, ...addedKinds.filter((k) => !seen.has(k))]
        })
      }
      return addedKinds
    } catch {
      // Lỗi kiểm tra cảnh vật không bao giờ chặn lưu bài hay hiển thị trang.
      return []
    } finally {
      checkingRef.current = false
    }
  }, [userId, reloadSeeds])

  // Khởi chạy bộ đếm chạm hoa/táo theo userId. Gửi xong add_taps thì kiểm tra mở khóa cảnh vật.
  useEffect(() => {
    if (!userId) return undefined
    return startTapCounter(userId, {
      onFlushed: () => {
        checkSceneryUnlock()
      },
    })
  }, [userId, checkSceneryUnlock])

  // Chỉ mở hộp báo khi KHÔNG ở trang viết và KHÔNG đang gõ.
  useEffect(() => {
    const update = () => setCanShow(!isWriteRoute(location.pathname) && !isTyping())
    update()
    document.addEventListener('focusin', update)
    document.addEventListener('focusout', update)
    return () => {
      document.removeEventListener('focusin', update)
      document.removeEventListener('focusout', update)
    }
  }, [location.pathname])

  const shouldShowDialog = pendingKinds.length > 0 && canShow

  return (
    <SceneryContext value={{ checkSceneryUnlock, progress, wateredCount, unlockTick }}>
      {children}
      {shouldShowDialog && (
        <SceneryUnlockDialog
          kinds={pendingKinds}
          onClose={() => setPendingKinds([])}
          onOpenMine={() => {
            setPendingKinds([])
            navigate('/?xem=vuon', { state: { openMineTab: 'scenery' } })
          }}
        />
      )}
    </SceneryContext>
  )
}
