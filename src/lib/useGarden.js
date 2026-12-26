// Hook lấy dữ liệu khu vườn của một tháng, dùng chung cho trang chủ và Lịch viết.
import { useEffect, useMemo, useState } from 'react'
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
import { getMonthAnswers } from './questions.js'
import { useTabReturn } from './useTabReturn.js'

// Trả về:
//   days    các ngày của tháng, null khi chưa tải được đúng tháng này. Đừng vẽ đất trống khi là null.
//   stats   { streak, longest, writtenCount, firstMonth, isNew }, null khi chưa tải được lần nào.
//           Đừng hiện số 0 khi là null, vì người dùng sẽ tưởng mất bài.
//   error   câu báo lỗi, chỉ có khi days là null
export function useGarden(month, today) {
  const [data, setData] = useState(null) // { month, entries, answers, written, on_time }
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
        if (!ignore) setData({ month, entries, answers, ...writtenDays })
      },
      (loadError) => {
        if (!ignore) setError(getDbErrorMessage(loadError))
      },
    )
    return () => {
      ignore = true
    }
  }, [month, today, loadCount])

  // useMemo: chỉ tính lại khi dữ liệu, tháng hoặc ngày đổi, không tính lại mỗi phút.
  const streakData = useMemo(() => {
    if (!data) return null
    const wateredDays = getWateredDays(data.on_time, data.late ?? [])
    const streakDays = getStreakDays(data.on_time, data.late ?? [])
    return {
      writtenDays: data.written,
      onTimeDays: data.on_time,
      wateredDays,
      streakDays,
    }
  }, [data])

  const days = useMemo(() => {
    if (data?.month !== month || !streakData) return null
    return getMonthDays(month, today, data.entries, data.answers).map((item) => ({
      ...item,
      canWater: item.state === 'empty' && getWaterInfo(item.day, today, streakData).canWater,
    }))
  }, [data, month, today, streakData])

  const stats = useMemo(
    () =>
      data &&
      streakData && {
        streak: getStreak(streakData.streakDays, today),
        longest: getLongestStreak(streakData.streakDays),
        writtenCount: countWrittenDays(data.written, month),
        firstMonth: (data.written[0] ?? today).slice(0, 7), // chưa viết gì thì chỉ xem được tháng này
        isNew: data.written.length === 0,
        ...streakData,
      },
    [data, streakData, month, today],
  )

  return { days, stats, error: days ? '' : error, reload }
}
