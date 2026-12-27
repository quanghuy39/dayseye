// Hook lấy dữ liệu khu vườn của một tháng, dùng chung cho trang chủ và Lịch viết.
import { useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { getDbErrorMessage } from './dbErrors.js'
import { getMonthEntries, getWrittenDays } from './entries.js'
import {
  countWrittenDays,
  getLongestStreak,
  getMonthDays,
  getStreak,
  getStreakDays,
  getWateredDays,
  getWaterInfo,
} from './garden.js'
import { readCache, writeCache } from './pageCache.js'
import { getMonthAnswers } from './questions.js'
import { useTabReturn } from './useTabReturn.js'

// Trả về:
//   days    các ngày của tháng, null khi chưa tải được đúng tháng này. Đừng vẽ đất trống khi là null.
//   stats   { streak, longest, writtenCount, firstMonth, isNew }, null khi chưa tải được lần nào.
//           Đừng hiện số 0 khi là null, vì người dùng sẽ tưởng mất bài.
//   error   câu báo lỗi, chỉ có khi days là null
//   isFresh true chỉ khi đã tải xong bản mới của đúng tháng và ngày này
export function useGarden(month, today) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const cacheKey = `garden:${month}`
  const requestKey = `${userId ?? ''}:${month}:${today}`

  const [data, setData] = useState(() => readCache(userId, cacheKey)) // { month, entries, answers, written, on_time }
  const [freshKey, setFreshKey] = useState('')
  const [error, setError] = useState('')
  const [loadCount, setLoadCount] = useState(0)
  const reload = () => setLoadCount((count) => count + 1)

  // Quay lại tab thì tải lại, để thấy bài vừa viết ở máy khác. Trong lúc tải và khi lỗi vẫn giữ dữ liệu cũ.
  useTabReturn(reload)

  // today nằm trong danh sách cuối nên sang ngày mới thì tải lại.
  useEffect(() => {
    let ignore = false // đã sang tháng khác thì bỏ kết quả đến muộn
    setError('')
    Promise.all([getMonthEntries(month), getMonthAnswers(month), getWrittenDays()]).then(
      ([entries, answers, writtenDays]) => {
        if (ignore) return
        const next = { month, entries, answers, ...writtenDays }
        writeCache(userId, cacheKey, next)
        setData(next)
        setFreshKey(requestKey)
      },
      (loadError) => {
        if (!ignore) setError(getDbErrorMessage(loadError))
      },
    )
    return () => {
      ignore = true
    }
  }, [month, today, loadCount, userId, cacheKey, requestKey])

  // Nếu dữ liệu đang giữ khác tháng (ví dụ đổi tháng ở Lịch viết), thử lấy nhanh từ cache.
  const activeData = data?.month === month ? data : readCache(userId, cacheKey)

  // useMemo: chỉ tính lại khi dữ liệu, tháng hoặc ngày đổi, không tính lại mỗi phút.
  const streakData = useMemo(() => {
    if (!activeData) return null
    const savedDays = activeData.saved ?? []
    const wateredDays = getWateredDays(activeData.on_time, activeData.late ?? [], savedDays)
    const streakDays = getStreakDays(activeData.on_time, activeData.late ?? [], savedDays)
    return {
      writtenDays: activeData.written,
      onTimeDays: activeData.on_time,
      wateredDays,
      savedDays,
      streakDays,
    }
  }, [activeData])

  const days = useMemo(() => {
    if (activeData?.month !== month || !streakData) return null
    return getMonthDays(month, today, activeData.entries, activeData.answers, streakData.savedDays).map((item) => ({
      ...item,
      canWater: item.state === 'empty' && getWaterInfo(item.day, today, streakData).canWater,
    }))
  }, [activeData, month, today, streakData])

  const stats = useMemo(
    () =>
      activeData &&
      streakData && {
        streak: getStreak(streakData.streakDays, today),
        longest: getLongestStreak(streakData.streakDays),
        writtenCount: countWrittenDays(activeData.written, month),
        firstMonth: (activeData.written[0] ?? today).slice(0, 7), // chưa viết gì thì chỉ xem được tháng này
        isNew: activeData.written.length === 0,
        ...streakData,
      },
    [activeData, streakData, month, today],
  )

  return { days, stats, error: days ? '' : error, isFresh: freshKey === requestKey, reload }
}
