// Hook nối bộ tự lưu nháp (draftSaver.js) với một ô viết: mở nháp, giữ chữ và trạng thái để hiện ra,
// và gọi lưu khi ẩn tab, khi có mạng trở lại, khi rời trang.
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { getDbErrorMessage } from './dbErrors.js'
import { removeDraftCopy, writeDraftCopy } from './draftCopies.js'
import { createDraftSaver } from './draftSaver.js'
import { createDraftDb, openDraft } from './textDrafts.js'

// Các bộ tự lưu đang chạy, kể cả bộ của trang vừa rời đi mà chưa lưu xong.
const savers = new Set()

// Lưu hết những gì còn dở, chờ tối đa 4 giây. Chữ đã có bản tạm nên không cần chờ lâu hơn.
// Trả về true khi mọi chữ đã ở trên Supabase.
export async function saveAllDrafts() {
  const saving = Promise.all([...savers].map((saver) => saver.saveNow()))
  const results = await Promise.race([saving, new Promise((resolve) => setTimeout(resolve, 4000, [false]))])
  return results.every(Boolean)
}

// Dùng khi đăng xuất: ngừng tự lưu để không bộ nào cất thêm bản tạm.
export function closeAllDrafts() {
  for (const saver of savers) saver.close()
}

// Bước 1: đọc nháp. page.kind là 'loading', 'error' hoặc 'ready'. base là chữ đã lưu chính thức.
// Trang dùng page.key làm key cho phần viết, để mở lại thì phần viết được tạo lại từ đầu.
export function useOpenDraft(slot, base) {
  const { user } = useAuth()
  const [page, setPage] = useState({ kind: 'loading' })
  const [loadCount, setLoadCount] = useState(0)

  useEffect(() => {
    let ignore = false
    async function open() {
      setPage({ kind: 'loading' })
      try {
        await saveAllDrafts()
        const start = await openDraft(user.id, slot, base)
        if (!ignore) setPage({ kind: 'ready', start, key: start.id + loadCount })
      } catch (error) {
        if (!ignore) setPage({ kind: 'error', message: getDbErrorMessage(error) })
      }
    }
    open()
    return () => {
      ignore = true
    }
    // slot và base chỉ đọc lúc mở. Muốn mở ô viết khác thì trang đổi key của cả khung.
  }, [loadCount, user.id])

  const reopen = useCallback(() => setLoadCount((count) => count + 1), [])
  return { page, reopen }
}

// Bước 2: tự lưu. fields là chữ đang hiện trong ô, change(newFields) gọi mỗi khi người dùng gõ.
export function useDraftSaver(slot, start) {
  const { user } = useAuth()
  const [fields, setFields] = useState(start.fields)
  const [saveState, setSaveState] = useState({ kind: 'idle' })

  const [saver] = useState(() =>
    createDraftSaver({
      start,
      db: createDraftDb(slot),
      copies: {
        write: (copy) => writeDraftCopy(user.id, slot, copy),
        remove: (key) => removeDraftCopy(user.id, slot, key),
      },
      onState: setSaveState,
    }),
  )

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'hidden') saver.saveNow()
    }
    // Trình duyệt không cho giữ tạm thì hỏi trước khi đóng tab, vì đóng là mất chữ.
    function handleBeforeUnload(event) {
      if (!saver.isSafeToLeave()) event.preventDefault()
    }
    savers.add(saver)
    saver.start()
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pagehide', saver.saveNow)
    window.addEventListener('online', saver.saveNow)
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('pagehide', saver.saveNow)
      window.removeEventListener('online', saver.saveNow)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      saver.stop().finally(() => {
        if (!saver.isActive()) savers.delete(saver)
      })
    }
  }, [saver])

  function change(newFields) {
    setFields((old) => ({ ...old, ...newFields })) // ô nhập giữ nguyên chữ đang gõ, chỉ bản gửi đi mới chuẩn hóa
    saver.change(newFields)
  }

  // Bỏ chữ trên máy này, hiện bản đã lưu ở nơi khác.
  function applySaved() {
    setFields(saver.useSaved())
  }

  return { saver, saveState, fields, change, applySaved }
}
