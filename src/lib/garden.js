// Tính toán cho khu vườn và Lịch viết: mỗi ngày mọc gì, tưới cây, chuỗi ngày, đếm cảm xúc. Xem mục 2.5 và 2.13 của bản thiết kế.
// Chỉ nhận dữ liệu rồi trả kết quả, không gọi Supabase, nên kiểm tra được bằng npm test.
import { addDays, countDays, formatDayMonth, isOnTime, listDays, toDay } from './dates.js'

export const MAX_WATERS_PER_MONTH = 2
export const WATER_WINDOW = 3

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

// Các ngày bị lỡ được tưới (mục 2.13):
//   - Nằm sau ngày đúng ngày đầu tiên (chưa có ngày đúng ngày nào thì không tưới được).
//   - Không phải ngày đúng ngày, có bài/câu trả lời hoàn thành từ D+1 đến hết D+3 theo giờ Hà Nội.
//   - Mỗi tháng (theo tháng của ngày bị lỡ) tối đa 2 ngày, ngày có done_at sớm hơn được chọn trước.
export function getWateredDays(onTimeDays, lateDays = []) {
  if (onTimeDays.length === 0 || lateDays.length === 0) return []
  const firstOnTime = [...onTimeDays].sort()[0]
  const onTimeSet = new Set(onTimeDays)

  const candidates = lateDays
    .filter((item) => {
      if (item.day <= firstOnTime || onTimeSet.has(item.day) || !item.done_at) return false
      const diff = countDays(item.day, toDay(new Date(item.done_at)))
      return diff >= 1 && diff <= WATER_WINDOW
    })
    .sort((a, b) => new Date(a.done_at) - new Date(b.done_at) || a.day.localeCompare(b.day))

  const usedPerMonth = new Map()
  const watered = []
  for (const item of candidates) {
    const month = item.day.slice(0, 7)
    const used = usedPerMonth.get(month) ?? 0
    if (used >= MAX_WATERS_PER_MONTH) continue
    usedPerMonth.set(month, used + 1)
    watered.push(item.day)
  }
  return watered.sort()
}

// Tập hợp mọi ngày được tính vào chuỗi: ngày đúng ngày cộng các ngày được tưới, không trùng và xếp tăng dần.
export function getStreakDays(onTimeDays, lateDays = []) {
  const watered = getWateredDays(onTimeDays, lateDays)
  return [...new Set([...onTimeDays, ...watered])].sort()
}

// Số lượt tưới còn lại trong một tháng (theo tháng của ngày bị lỡ).
export function getRemainingWaters(month, wateredDays) {
  const used = wateredDays.filter((day) => day.startsWith(month)).length
  return Math.max(0, MAX_WATERS_PER_MONTH - used)
}

// Thông tin tưới cây cho một ngày chưa viết.
export function getWaterInfo(day, today, { writtenDays = [], onTimeDays = [], wateredDays = [], streakDays = [] }) {
  const diff = countDays(day, today)
  const inWindow = diff >= 1 && diff <= WATER_WINDOW
  const afterFirst = onTimeDays.length > 0 && day > [...onTimeDays].sort()[0]
  const isEmpty = !writtenDays.includes(day)
  const remaining = getRemainingWaters(day.slice(0, 7), wateredDays)
  const canWater = isEmpty && inWindow && afterFirst && remaining > 0
  const isOutOfWaters = isEmpty && inWindow && afterFirst && remaining === 0
  const deadline = addDays(day, WATER_WINDOW)
  const currentStreak = getStreak(streakDays, today)
  const nextStreak = canWater ? getStreak([...new Set([...streakDays, day])].sort(), today) : currentStreak
  const connectsStreak = canWater && nextStreak > currentStreak

  return {
    canWater,
    isOutOfWaters,
    remaining,
    deadline,
    nextStreak,
    connectsStreak,
  }
}

// Câu cho trình đọc màn hình, ví dụ "21 tháng 12, đã viết, Vui".
export function getDayLabel({ day, state, mood, canWater }) {
  if (state === 'empty' && canWater) return `${formatDayMonth(day)}, chưa viết gì, còn tưới được để nối lại chuỗi`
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
