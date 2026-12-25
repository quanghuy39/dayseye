// Tính toán cho khu vườn và Lịch viết: mỗi ngày mọc gì, chuỗi ngày, đếm cảm xúc. Xem mục 2.5 của bản thiết kế.
// Chỉ nhận dữ liệu rồi trả kết quả, không gọi Supabase, nên kiểm tra được bằng npm test.
import { addDays, formatDayMonth, isOnTime, listDays } from './dates.js'

// Bài hoàn thành sau cùng có chọn cảm xúc. Không có bài nào thì trả về undefined.
function findLatestWithMood(entries) {
  return entries
    .filter((entry) => entry.mood)
    .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))[0]
}

// Trạng thái của một ngày. entries là các bài hoàn thành của ngày đó.
//   flower hoa, bud nụ, leaf cây lá, empty đất trống, sprout mầm của hôm nay, future ngày chưa tới
function getDayState(day, today, entries, hasAnswer) {
  if (day > today) return { state: 'future' }

  // Bài đúng ngày được ưu tiên hơn bài viết bù, kể cả khi bài viết bù hoàn thành sau.
  const onTime = findLatestWithMood(entries.filter((entry) => isOnTime(entry.published_at, day)))
  if (onTime) return { state: 'flower', mood: onTime.mood }
  const late = findLatestWithMood(entries)
  if (late) return { state: 'bud', mood: late.mood }

  if (entries.length > 0 || hasAnswer) return { state: 'leaf' }
  return { state: day === today ? 'sprout' : 'empty' }
}

// Mọi ngày trong tháng: [{ day, state, mood, entries, answer }, ...].
// entries và answers là các bài hoàn thành và câu trả lời của tháng đó.
export function getMonthDays(month, today, entries, answers) {
  return listDays(month).map((day) => {
    const dayEntries = entries.filter((entry) => entry.entry_date === day)
    const answer = answers.find((item) => item.question_date === day)
    return { day, entries: dayEntries, answer, ...getDayState(day, today, dayEntries, Boolean(answer)) }
  })
}

// Chuỗi hiện tại. onTimeDays là danh sách ngày đúng ngày.
// Hôm nay chưa viết thì đếm từ hôm qua, vì chuỗi chỉ ngắt khi hết ngày.
export function getStreak(onTimeDays, today) {
  const days = new Set(onTimeDays)
  let day = days.has(today) ? today : addDays(today, -1)
  let count = 0
  while (days.has(day)) {
    count++
    day = addDays(day, -1)
  }
  return count
}

// Chuỗi dài nhất từ trước đến nay. Danh sách ngày phải xếp tăng dần và không trùng.
export function getLongestStreak(onTimeDays) {
  let longest = 0
  let count = 0
  onTimeDays.forEach((day, index) => {
    const isNext = index > 0 && addDays(onTimeDays[index - 1], 1) === day
    count = isNext ? count + 1 : 1
    longest = Math.max(longest, count)
  })
  return longest
}

export function countWrittenDays(writtenDays, month) {
  return writtenDays.filter((day) => day.startsWith(month)).length
}

// Mỗi cảm xúc có mấy ngày trong tháng, nhiều nhất đứng trước. Ngày cây lá không được đếm.
export function countMoods(monthDays) {
  const counts = new Map()
  for (const { mood } of monthDays) {
    if (!mood) continue
    const count = counts.get(mood.id)?.count ?? 0
    counts.set(mood.id, { mood, count: count + 1 })
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.mood.position - b.mood.position)
}

// Câu cho trình đọc màn hình, ví dụ "21 tháng 12, đã viết, Vui".
export function getDayLabel({ day, state, mood }) {
  const texts = {
    flower: `đã viết, ${mood?.name}`,
    bud: `đã viết bù, ${mood?.name}`,
    leaf: 'đã viết, cây lá',
    empty: 'chưa viết gì',
    sprout: 'hôm nay chưa viết, mở trang viết',
    future: 'chưa tới',
  }
  return `${formatDayMonth(day)}, ${texts[state]}`
}
