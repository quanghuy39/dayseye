// Hook tìm bài theo từ khóa và bộ lọc, mỗi lần tải 30 bài.
// Khi có từ khóa: tải lần lượt theo bộ lọc, mở khóa và tìm trên máy, báo tiến độ "Đang tìm X/Y bài".
import { useEffect, useState } from 'react'
import { getDbErrorMessage } from './dbErrors.js'
import { searchEntries } from './entries.js'

export function useEntrySearch({ text, category, month, mood }) {
  // entries là null khi chưa có kết quả nào.
  const [result, setResult] = useState({
    entries: null,
    count: 0,
    error: '',
    loading: true,
    searchProgress: null,
  })
  const [loadCount, setLoadCount] = useState(0) // tăng lên thì tìm lại từ đầu

  useEffect(() => {
    let ignore = false
    const controller = new AbortController()
    setResult((old) => ({ ...old, loading: true, error: '', searchProgress: null }))
    searchEntries({ text, category, month, mood }, 0, {
      signal: controller.signal,
      onProgress: (p) => {
        if (!ignore) setResult((old) => ({ ...old, searchProgress: p }))
      },
    })
      .then(({ entries, count }) => {
        if (!ignore) setResult({ entries, count, error: '', loading: false, searchProgress: null })
      })
      .catch((error) => {
        if (!ignore && !controller.signal.aborted) {
          setResult({ entries: null, count: 0, error: getDbErrorMessage(error), loading: false, searchProgress: null })
        }
      })
    return () => {
      ignore = true
      controller.abort()
    }
  }, [text, category, month, mood, loadCount])

  async function loadMore() {
    const { entries } = result
    setResult((old) => ({ ...old, loading: true, error: '' }))
    const update = (makeNew) => setResult((old) => (old.entries === entries ? makeNew(old) : old))
    try {
      const more = await searchEntries({ text, category, month, mood }, entries.length)
      const newEntries = more.entries.filter((entry) => !entries.some((old) => old.id === entry.id))
      update(() => ({ entries: [...entries, ...newEntries], count: more.count, error: '', loading: false, searchProgress: null }))
    } catch (error) {
      update((old) => ({ ...old, error: getDbErrorMessage(error), loading: false }))
    }
  }

  return { ...result, loadMore, reload: () => setLoadCount(loadCount + 1) }
}
