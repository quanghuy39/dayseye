// Hook dùng chung để tải danh sách nhân vật, tự mở khóa nếu người dùng đã đạt mốc, và bật/tắt từng con.
import { useCallback, useEffect, useState } from 'react'
import { getCharacters, getEligibleKinds, setCharacterShown, unlockCharacters } from './characters.js'
import { getDbErrorMessage } from './dbErrors.js'
import { useTabReturn } from './useTabReturn.js'

// longest: chuỗi dài nhất từ useGarden (undefined/null khi chưa tải xong).
// Tải lỗi thì status === 'error', characters === null (khu vườn vẫn hiện bình thường, không báo sai chưa mở khóa).
export function useCharacters(longest) {
  const [characters, setCharacters] = useState(null)
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)

  const reload = useCallback(() => setLoadCount((count) => count + 1), [])
  useTabReturn(reload)

  useEffect(() => {
    let ignore = false
    setError('')
    getCharacters().then(
      (rows) => {
        if (ignore) return
        setCharacters(rows)
        setStatus('ready')
      },
      (loadError) => {
        if (ignore) return
        setError(getDbErrorMessage(loadError))
        setStatus('error')
      },
    )
    return () => {
      ignore = true
    }
  }, [loadCount])

  // Người đã đạt mốc từ trước (hoặc vừa đạt mốc ở máy khác) khi mở trang chủ / Lịch viết sẽ có ngay nhân vật.
  useEffect(() => {
    if (status !== 'ready' || !Array.isArray(characters) || typeof longest !== 'number') return
    const existing = new Set(characters.map((row) => row.kind))
    const missing = getEligibleKinds(longest).filter((kind) => !existing.has(kind))
    if (missing.length === 0) return

    let ignore = false
    unlockCharacters(missing)
      .then((added) => {
        if (ignore || added.length === 0) return
        setCharacters((old) => {
          if (!old) return old
          const seen = new Set(old.map((row) => row.kind))
          return [...old, ...added.filter((row) => !seen.has(row.kind))]
        })
      })
      .catch(() => {
        // Lỗi mở khóa nền thì giữ nguyên danh sách đang có, không làm hỏng khu vườn.
      })
    return () => {
      ignore = true
    }
  }, [status, characters, longest])

  // Bật/tắt một nhân vật. Lưu lỗi thì hoàn tác về giá trị cũ và trả về câu lỗi.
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

  return { characters, status, error, reload, toggleCharacter }
}
