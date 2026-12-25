// Hook nối bộ tự lưu (entrySaver.js) với trang viết: tạo bộ tự lưu, giữ trạng thái để hiện ra,
// và gọi lưu khi ẩn tab, khi có mạng trở lại, khi rời trang.
import { useEffect, useRef, useState } from 'react'
import { entryDb } from './entries.js'
import { createEntrySaver } from './entrySaver.js'
import { removeCopy, writeCopy } from './localCopies.js'

export function useEntrySaver({ userId, start, onCreated }) {
  const [saveState, setSaveState] = useState({ kind: 'idle' })
  const [choosing, setChoosing] = useState(false) // đang hỏi giữ bản trên máy này hay bản đã lưu

  // Bộ tự lưu chỉ được tạo một lần lúc mở bài, nên phải luôn giữ onCreated mới nhất ở đây cho nó gọi.
  const onCreatedRef = useRef(onCreated)
  useEffect(() => {
    onCreatedRef.current = onCreated
  })

  const [saver] = useState(() =>
    createEntrySaver({
      start,
      db: entryDb,
      copies: { write: (copy) => writeCopy(userId, copy), remove: (copy) => removeCopy(userId, copy) },
      onState: (state) => {
        setSaveState(state)
        if (state.kind === 'conflict') setChoosing(true)
      },
      onCreated: (id) => onCreatedRef.current(id),
    }),
  )

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'hidden') saver.saveNow()
    }
    saver.start()
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pagehide', saver.saveNow)
    window.addEventListener('online', saver.saveNow)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('pagehide', saver.saveNow)
      window.removeEventListener('online', saver.saveNow)
      saver.stop()
    }
  }, [saver])

  return { saver, saveState, choosing, setChoosing }
}
