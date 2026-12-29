// Hook dùng chung để tải danh sách nhân vật (cả con tặng, con mua thêm và 8 cảnh vật),
// tự mở khóa khi đạt mốc chuỗi, bật/tắt/cất/thả và bán lại con mua thêm.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import {
  getCharacters,
  getEligibleKinds,
  getPurchasedGardenAnimals,
  resetAllScenerySpots,
  setCharacterShown,
  setCharacterUsesRare,
  setPurchasedAnimalShown,
  unlockCharacters,
  unlockRareColors,
  updateCharacterSpot,
} from './characters.js'
import { getEligibleRareKinds } from './rareColors.js'
import { getDbErrorMessage } from './dbErrors.js'
import {
  buildGardenAnimals,
  MAX_SHOWN_GARDEN_ANIMALS,
  pickHideTarget,
  pickShownGardenAnimals,
  pickShowTarget,
} from './gardenInventory.js'
import { readCache, writeCache } from './pageCache.js'
import { sellShopItem } from './shopActions.js'
import { useTabReturn } from './useTabReturn.js'

const CHARACTERS_CACHE_KEY = 'characters'

// longest: chuỗi dài nhất từ useGarden (undefined/null khi chưa tải xong).
// Tải lỗi thì status === 'error', characters === null (khu vườn vẫn hiện bình thường).
export function useCharacters(longest) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const cached = readCache(userId, CHARACTERS_CACHE_KEY)

  const [characters, setCharacters] = useState(() => cached?.characters ?? null)
  const [purchased, setPurchased] = useState(() => cached?.purchased ?? [])
  const [status, setStatus] = useState(() => (cached ? 'ready' : 'loading')) // 'loading' | 'ready' | 'error'
  const [isFresh, setIsFresh] = useState(false)
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)
  const [justUnlockedKinds, setJustUnlockedKinds] = useState([])

  const clearJustUnlocked = useCallback(() => setJustUnlockedKinds([]), [])

  const reload = useCallback(() => setLoadCount((count) => count + 1), [])
  useTabReturn(reload)

  useEffect(() => {
    let ignore = false
    setError('')
    Promise.all([getCharacters(), getPurchasedGardenAnimals().catch(() => [])]).then(
      ([rows, bought]) => {
        if (ignore) return
        setCharacters(rows)
        setPurchased(bought)
        setStatus('ready')
        setIsFresh(true)
        writeCache(userId, CHARACTERS_CACHE_KEY, { characters: rows, purchased: bought })
      },
      (loadError) => {
        if (ignore) return
        setError(getDbErrorMessage(loadError))
        setStatus((old) => (old === 'ready' ? 'ready' : 'error'))
      },
    )
    return () => {
      ignore = true
    }
  }, [loadCount, userId])

  // Sau khi đã có bản mới, mọi thao tác bật/tắt/mua/bán/kéo đều cập nhật lại bộ nhớ tạm.
  useEffect(() => {
    if (!isFresh || !userId || !Array.isArray(characters)) return
    writeCache(userId, CHARACTERS_CACHE_KEY, { characters, purchased })
  }, [isFresh, userId, characters, purchased])

  // Người đã đạt mốc từ trước khi mở trang sẽ có ngay nhân vật của mốc đó.
  useEffect(() => {
    if (!isFresh || status !== 'ready' || !Array.isArray(characters) || typeof longest !== 'number') return
    const existing = new Set(characters.map((row) => row.kind))
    const missing = getEligibleKinds(longest).filter((kind) => !existing.has(kind))
    if (missing.length === 0) return

    let ignore = false
    unlockCharacters(missing)
      .then((added) => {
        if (ignore || added.length === 0) return
        setJustUnlockedKinds((old) => [...new Set([...old, ...added.map((row) => row.kind)])])
        setCharacters((old) => {
          if (!old) return old
          const seen = new Set(old.map((row) => row.kind))
          return [...old, ...added.filter((row) => !seen.has(row.kind))]
        })
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [isFresh, status, characters, longest])

  // Tự mở khóa màu hiếm cho các loài đã có khi chuỗi dài nhất chạm mốc (90, 120, 150, 180, 210).
  useEffect(() => {
    if (!isFresh || status !== 'ready' || !Array.isArray(characters) || typeof longest !== 'number') return
    const lockedRare = characters.filter((row) => !row.rare_unlocked_at).map((row) => row.kind)
    const missingRare = getEligibleRareKinds(longest, lockedRare)
    if (missingRare.length === 0) return

    let ignore = false
    unlockRareColors(missingRare)
      .then((unlockedKinds) => {
        if (ignore || unlockedKinds.length === 0) return
        const set = new Set(unlockedKinds)
        const nowIso = new Date().toISOString()
        setCharacters((old) =>
          old ? old.map((row) => (set.has(row.kind) ? { ...row, rare_unlocked_at: row.rare_unlocked_at ?? nowIso } : row)) : old,
        )
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [isFresh, status, characters, longest])

  const animals = useMemo(() => buildGardenAnimals(characters ?? [], purchased), [characters, purchased])
  const shownAnimals = useMemo(() => pickShownGardenAnimals(animals, MAX_SHOWN_GARDEN_ANIMALS), [animals])
  const shownCount = useMemo(() => animals.filter((item) => item.isShown).length, [animals])

  // Bật/tắt một dòng trong bảng characters (dùng cho 8 cảnh vật hoặc API cũ).
  const toggleCharacter = useCallback(async (kind, nextShown) => {
    let previous = null
    setCharacters((old) => {
      if (!old) return old
      previous = old.find((row) => row.kind === kind)?.is_shown ?? true
      return old.map((row) => (row.kind === kind ? { ...row, is_shown: nextShown } : row))
    })

    const { data, errorMessage } = await setCharacterShown(kind, nextShown)
    if (errorMessage) {
      setCharacters((old) =>
        old ? old.map((row) => (row.kind === kind ? { ...row, is_shown: previous } : row)) : old,
      )
      return errorMessage
    }
    setCharacters((old) => (old ? old.map((row) => (row.kind === kind ? data : row)) : old))
    return ''
  }, [])

  // Bấm − : cất con mua thêm trước, hết mới cất con được tặng.
  const hideOne = useCallback(
    async (kind) => {
      const target = pickHideTarget(animals, kind)
      if (!target) return ''
      if (target.source === 'character') return toggleCharacter(kind, false)

      setPurchased((old) => old.map((row) => (row.id === target.id ? { ...row, is_shown: false } : row)))
      const { data, errorMessage } = await setPurchasedAnimalShown(target.id, false)
      if (errorMessage) {
        setPurchased((old) => old.map((row) => (row.id === target.id ? { ...row, is_shown: true } : row)))
        return errorMessage
      }
      setPurchased((old) => old.map((row) => (row.id === target.id ? data : row)))
      return ''
    },
    [animals, toggleCharacter],
  )

  // Bấm + : giới hạn 8 con cùng hiện (chỉ kiểm tra ở giao diện). Thả con tặng trước.
  const showOneMore = useCallback(
    async (kind) => {
      if (shownCount >= MAX_SHOWN_GARDEN_ANIMALS) {
        return `Khu vườn đã đủ ${MAX_SHOWN_GARDEN_ANIMALS} con đang hiện. Cất bớt một con trước nhé.`
      }
      const target = pickShowTarget(animals, kind)
      if (!target) return ''
      if (target.source === 'character') return toggleCharacter(kind, true)

      setPurchased((old) => old.map((row) => (row.id === target.id ? { ...row, is_shown: true } : row)))
      const { data, errorMessage } = await setPurchasedAnimalShown(target.id, true)
      if (errorMessage) {
        setPurchased((old) => old.map((row) => (row.id === target.id ? { ...row, is_shown: false } : row)))
        return errorMessage
      }
      setPurchased((old) => old.map((row) => (row.id === target.id ? data : row)))
      return ''
    },
    [animals, shownCount, toggleCharacter],
  )

  // Bán một con mua thêm. Trả về { total, sold, refund, errorMessage }.
  const sellAnimal = useCallback(async (id) => {
    try {
      const res = await sellShopItem(id)
      setPurchased((old) => old.filter((row) => row.id !== id))
      return { ...res, errorMessage: '' }
    } catch (err) {
      return { total: null, sold: false, refund: 0, errorMessage: getDbErrorMessage(err) }
    }
  }, [])

  // Ghi thêm một con vừa mua vào danh sách cục bộ (không cần đợi tải lại toàn bộ).
  const addPurchasedAnimal = useCallback((item) => {
    if (!item) return
    setPurchased((old) => (old.some((row) => row.id === item.id) ? old : [...old, item]))
  }, [])

  // Đổi màu thường / màu hiếm cho một loài.
  const toggleRare = useCallback(async (kind, usesRare) => {
    let previous = false
    setCharacters((old) => {
      if (!old) return old
      previous = Boolean(old.find((row) => row.kind === kind)?.uses_rare)
      return old.map((row) => (row.kind === kind ? { ...row, uses_rare: usesRare } : row))
    })
    const { data, errorMessage } = await setCharacterUsesRare(kind, usesRare)
    if (errorMessage) {
      setCharacters((old) =>
        old ? old.map((row) => (row.kind === kind ? { ...row, uses_rare: previous } : row)) : old,
      )
      return errorMessage
    }
    setCharacters((old) => (old ? old.map((row) => (row.kind === kind ? data : row)) : old))
    return ''
  }, [])

  // Lưu vị trí cảnh vật khi kéo thả (quy tắc 26). Trả về thông báo lỗi nếu lưu thất bại.
  const saveSpot = useCallback(async (kind, spot) => {
    let previous = null
    setCharacters((old) => {
      if (!old) return old
      previous = old.find((row) => row.kind === kind)?.spot ?? null
      return old.map((row) => (row.kind === kind ? { ...row, spot } : row))
    })
    const { data, errorMessage } = await updateCharacterSpot(kind, spot)
    if (errorMessage) {
      setCharacters((old) =>
        old ? old.map((row) => (row.kind === kind ? { ...row, spot: previous } : row)) : old,
      )
      return errorMessage
    }
    setCharacters((old) => (old ? old.map((row) => (row.kind === kind ? data : row)) : old))
    return ''
  }, [])

  // Đưa mọi cảnh vật về vị trí mặc định.
  const resetSpots = useCallback(async (kinds) => {
    const { data, errorMessage } = await resetAllScenerySpots(kinds)
    if (errorMessage) return errorMessage
    const byKind = new Map((data ?? []).map((row) => [row.kind, row]))
    setCharacters((old) => (old ? old.map((row) => byKind.get(row.kind) ?? row) : old))
    return ''
  }, [])

  // Thêm các dòng cảnh vật vừa mở khóa vào danh sách cục bộ.
  const addCharacters = useCallback((rows) => {
    if (!rows || rows.length === 0) return
    setCharacters((old) => {
      if (!old) return rows
      const seen = new Set(old.map((row) => row.kind))
      return [...old, ...rows.filter((row) => !seen.has(row.kind))]
    })
  }, [])

  return {
    characters,
    purchased,
    animals,
    shownAnimals,
    shownCount,
    status,
    isFresh,
    error,
    justUnlockedKinds,
    clearJustUnlocked,
    reload,
    toggleCharacter,
    hideOne,
    showOneMore,
    sellAnimal,
    addPurchasedAnimal,
    toggleRare,
    saveSpot,
    resetSpots,
    addCharacters,
  }
}
