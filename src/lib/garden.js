// Tính toán cho khu vườn và Lịch viết: mỗi ngày mọc gì, tưới cây, chuỗi ngày, đếm cảm xúc. Xem mục 2.5 và 2.13 của bản thiết kế.
// Chỉ nhận dữ liệu rồi trả kết quả, không gọi Supabase, nên kiểm tra được bằng npm test.
import { addDays, countDays, formatDayMonth, isOnTime, listDays, toDay } from './dates.js'

export const MAX_WATERS_PER_MONTH = 2
export const WATER_WINDOW = 3
export const RESCUE_WINDOW = 30
export const MAX_CLUSTER_FLOWERS = 3

// Vị trí [dời ngang, độ xoay, cỡ] của từng bông trong khóm. Phần tử đầu là bông chính.
export const CLUSTER_PLACE = {
  1: [[0, 0, 1]],
  2: [
    [-8, -9, 0.9],
    [13, 17, 0.66],
  ],
  3: [
    [0, 0, 0.88],
    [-13, -19, 0.64],
    [13, 19, 0.64],
  ],
}

// Danh sách tối đa 3 bông của một ngày:
// đúng ngày trước viết bù -> bài dài hơn trước (text_length thiếu coi là 0) -> hoàn thành sau trước.
export function getDayFlowers(day, entries) {
  return entries
    .filter((entry) => entry.mood)
    .map((entry) => ({
      state: isOnTime(entry.published_at, day) ? 'flower' : 'bud',
      mood: entry.mood,
      length: entry.text_length ?? 0,
      time: new Date(entry.published_at).getTime(),
    }))
    .sort((a, b) => {
      const rankA = a.state === 'flower' ? 0 : 1
      const rankB = b.state === 'flower' ? 0 : 1
      if (rankA !== rankB) return rankA - rankB
      if (b.length !== a.length) return b.length - a.length
      return b.time - a.time
    })
    .slice(0, MAX_CLUSTER_FLOWERS)
    .map(({ state, mood }) => ({ state, mood }))
}

// Trạng thái của một ngày. entries là các bài hoàn thành của ngày đó.
//   flower hoa, bud nụ, leaf cây lá, saved đã cứu bằng bình tưới, empty đất trống, sprout mầm của hôm nay, future ngày chưa tới
function getDayState(day, today, entries, hasAnswer, isSaved = false) {
  if (day > today) return { state: 'future', flowers: [] }

  const flowers = getDayFlowers(day, entries)
  if (flowers.length > 0) return { state: flowers[0].state, mood: flowers[0].mood, flowers }

  if (entries.length > 0 || hasAnswer) return { state: 'leaf', flowers: [] }
  if (day === today) return { state: 'sprout', flowers: [] }
  return { state: isSaved ? 'saved' : 'empty', flowers: [] }
}

// Mọi ngày trong tháng: [{ day, state, mood, entries, answer }, ...].
// entries và answers là các bài hoàn thành và câu trả lời của tháng đó.
// savedDays là danh sách ngày đã cứu bằng Bình tưới hòa hôi.
export function getMonthDays(month, today, entries, answers, savedDays = []) {
  const savedSet = new Set(savedDays ?? [])
  return listDays(month).map((day) => {
    const dayEntries = entries.filter((entry) => entry.entry_date === day)
    const answer = answers.find((item) => item.question_date === day)
    return {
      day,
      entries: dayEntries,
      answer,
      ...getDayState(day, today, dayEntries, Boolean(answer), savedSet.has(day)),
    }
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

// Ngày đúng ngày đầu tiên (nhỏ nhất). Không có thì trả về null.
export function getFirstOnTimeDay(onTimeDays) {
  if (!Array.isArray(onTimeDays) || onTimeDays.length === 0) return null
  return [...onTimeDays].sort()[0]
}

// Các ngày bị lỡ được tưới (mục 2.13):
//   - Nằm sau ngày đúng ngày đầu tiên (chưa có ngày đúng ngày nào thì không tưới được).
//   - Không phải ngày đúng ngày, không phải ngày đã cứu bằng bình tưới.
//   - Có bài/câu trả lời hoàn thành từ D+1 đến hết D+3 theo giờ Hà Nội.
//   - Mỗi tháng (theo tháng của ngày bị lỡ) tối đa 2 ngày, ngày có done_at sớm hơn được chọn trước.
export function getWateredDays(onTimeDays, lateDays = [], savedDays = []) {
  const firstOnTime = getFirstOnTimeDay(onTimeDays)
  if (!firstOnTime || lateDays.length === 0) return []
  const onTimeSet = new Set(onTimeDays)
  const savedSet = new Set(savedDays ?? [])

  const candidates = lateDays
    .filter((item) => {
      if (item.day <= firstOnTime || onTimeSet.has(item.day) || savedSet.has(item.day) || !item.done_at) return false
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

// Tập hợp mọi ngày được tính vào chuỗi: ngày đúng ngày, ngày được tưới miễn phí
// và ngày đã cứu bằng bình tưới (chỉ lấy ngày sau ngày đúng ngày đầu tiên).
export function getStreakDays(onTimeDays, lateDays = [], savedDays = []) {
  const watered = getWateredDays(onTimeDays, lateDays, savedDays)
  const firstOnTime = getFirstOnTimeDay(onTimeDays)
  const validSaved = firstOnTime ? (savedDays ?? []).filter((day) => day > firstOnTime) : []
  return [...new Set([...onTimeDays, ...watered, ...validSaved])].sort()
}

// Số lượt tưới còn lại trong một tháng (theo tháng của ngày bị lỡ).
export function getRemainingWaters(month, wateredDays) {
  const used = wateredDays.filter((day) => day.startsWith(month)).length
  return Math.max(0, MAX_WATERS_PER_MONTH - used)
}

// Thông tin tưới cây miễn phí cho một ngày chưa viết.
export function getWaterInfo(
  day,
  today,
  { writtenDays = [], onTimeDays = [], wateredDays = [], streakDays = [], savedDays = [] },
) {
  const diff = countDays(day, today)
  const inWindow = diff >= 1 && diff <= WATER_WINDOW
  const firstOnTime = getFirstOnTimeDay(onTimeDays)
  const afterFirst = Boolean(firstOnTime && day > firstOnTime)
  const isEmpty = !writtenDays.includes(day) && !(savedDays ?? []).includes(day)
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

// Thông tin cứu ngày bằng Bình tưới hòa hôi (mục 2.26).
// missingDays là số ngày sau day và trước today chưa có trong chuỗi (hôm nay chưa viết không bị coi là ngày lỡ).
export function getRescueInfo(day, today, { onTimeDays = [], streakDays = [], savedDays = [] } = {}) {
  const diff = countDays(day, today)
  const inWindow = diff >= 1 && diff <= RESCUE_WINDOW
  const firstOnTime = getFirstOnTimeDay(onTimeDays)
  const afterFirst = Boolean(firstOnTime && day > firstOnTime)
  const streakSet = new Set(streakDays)
  const alreadyInStreak = streakSet.has(day) || (savedDays ?? []).includes(day)
  const canRescue = inWindow && afterFirst && !alreadyInStreak

  if (!canRescue) return { canRescue: false, nextStreak: getStreak(streakDays, today), missingDays: 0 }

  let missingDays = 0
  for (let offset = 1; offset < diff; offset++) {
    const checkDay = addDays(day, offset)
    if (!streakSet.has(checkDay)) missingDays++
  }

  const nextStreak = getStreak([...new Set([...streakDays, day])].sort(), today)
  return { canRescue: true, nextStreak, missingDays }
}

// Câu cho trình đọc màn hình, ví dụ "21 tháng 12, đã viết, Vui".
export function getDayLabel({ day, state, mood, flowers, canWater }) {
  if (state === 'empty' && canWater) return `${formatDayMonth(day)}, chưa viết gì, còn tưới được để nối lại chuỗi`
  const texts = {
    flower: `đã viết, ${mood?.name}`,
    bud: `đã viết bù, ${mood?.name}`,
    leaf: 'đã viết, cây lá',
    saved: 'đã cứu bằng bình tưới',
    empty: 'chưa viết gì',
    sprout: 'hôm nay chưa viết, mở trang viết',
    future: 'chưa tới',
  }
  const extra = flowers && flowers.length >= 2 ? `, ${flowers.length} bông` : ''
  return `${formatDayMonth(day)}, ${texts[state]}${extra}`
}
