// Đồng bộ chuỗi, mở khóa con vật/màu hiếm và thu hạt giống sau khi viết bài, trả lời hoặc cứu ngày.
// Dùng chung giữa BloomDialogs.jsx và DayDialog.jsx để mỗi mốc chỉ mở và báo đúng một lần.
import { getEligibleKinds, unlockCharacters, unlockRareColors } from './characters.js'
import { getWrittenDays } from './entries.js'
import { getLongestStreak, getStreak, getStreakDays, getWateredDays } from './garden.js'
import { getEligibleRareKinds } from './rareColors.js'
import { collectSeeds, summarizeSeedReward } from './seeds.js'

export async function syncStreakAfterChange({
  day,
  today,
  cacheKey,
  onTime = false,
  seedReason = null,
  setSeeds,
  checkSceneryUnlock,
  refreshMemories,
}) {
  const { on_time: onTimeDays = [], late: lateDays = [], saved: savedDays = [] } = await getWrittenDays()
  const wateredDays = getWateredDays(onTimeDays, lateDays, savedDays)
  const streakDays = getStreakDays(onTimeDays, lateDays, savedDays)
  const isWatered = !onTime && wateredDays.includes(day)
  const isSaved = savedDays.includes(day)
  const streak = getStreak(streakDays, today)
  const longest = getLongestStreak(streakDays)

  let newGuests = []
  let newRares = []
  if (onTime || isWatered || isSaved) {
    const eligible = getEligibleKinds(longest)
    if (eligible.length > 0) {
      try {
        const added = await unlockCharacters(eligible, cacheKey)
        newGuests = added.map((row) => row.kind)
      } catch {
        newGuests = []
      }
    }
    const rareEligible = getEligibleRareKinds(longest, eligible)
    if (rareEligible.length > 0) {
      try {
        newRares = await unlockRareColors(rareEligible, cacheKey)
      } catch {
        newRares = []
      }
    }
  }

  // Gọi collectSeeds sau unlockCharacters để hộp báo có cả 10 hạt của con vật mới.
  // Lỗi hạt không bao giờ chặn hộp báo hay chuỗi ngày.
  let seedReward = null
  try {
    const seedResult = await collectSeeds(cacheKey)
    if (typeof seedResult?.total === 'number') setSeeds?.(seedResult.total)
    seedReward = summarizeSeedReward(seedResult, { day, reason: seedReason, newGuests })
  } catch {
    seedReward = null
  }

  checkSceneryUnlock?.()
  refreshMemories?.()

  return { isWatered, isSaved, streak, longest, newGuests, newRares, seedReward }
}
