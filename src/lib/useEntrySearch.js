// Hook tìm bài theo từ khóa và bộ lọc, mỗi lần tải 30 bài.
import { useEffect, useState } from 'react'
import { getDbErrorMessage } from './dbErrors.js'
import { searchEntries } from './entries.js'

export function useEntrySearch({ text, category, month, mood }) {
  // entries là null khi chưa có kết quả nào.
  const [result, setResult] = useState({ entries: null, count: 0, error: '', loading: true })
  const [loadCount, setLoadCount] = useState(0) // tăng lên thì tìm lại từ đầu

  useEffect(() => {
    // Khi bộ lọc đổi, React chạy hàm dọn dẹp ở cuối làm ignore = true.
    // Nhờ vậy kết quả của lần tìm cũ có đến muộn cũng bị bỏ, không đè lên kết quả mới.
    let ignore = false
    setResult((old) => ({ ...old, loading: true, error: '' }))
    searchEntries({ text, category, month, mood }, 0)
      .then(({ entries, count }) => {
        if (!ignore) setResult({ entries, count, error: '', loading: false })
      })
      .catch((error) => {
        if (!ignore) setResult({ entries: null, count: 0, error: getDbErrorMessage(error), loading: false })
      })
    return () => {
      ignore = true
    }
  }, [text, category, month, mood, loadCount])

  async function loadMore() {
    const { entries } = result
    setResult((old) => ({ ...old, loading: true, error: '' }))
    // Danh sách đã đổi trong lúc chờ (người dùng vừa lọc) thì bỏ kết quả này.
    const update = (makeNew) => setResult((old) => (old.entries === entries ? makeNew(old) : old))
    try {
      const more = await searchEntries({ text, category, month, mood }, entries.length)
      // Bài vừa được thêm ở máy khác có thể đẩy một bài sang trang sau, nên bỏ bài đã có.
      const newEntries = more.entries.filter((entry) => !entries.some((old) => old.id === entry.id))
      update(() => ({ entries: [...entries, ...newEntries], count: more.count, error: '', loading: false }))
    } catch (error) {
      update((old) => ({ ...old, error: getDbErrorMessage(error), loading: false }))
    }
  }

  return { ...result, loadMore, reload: () => setLoadCount(loadCount + 1) }
}
