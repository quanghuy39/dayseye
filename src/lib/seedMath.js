// Hàm thuần tính lý do và tổng hợp phần thưởng hạt giống (mục 2.17).
// Tách khỏi seeds.js để npm test chạy trực tiếp bằng Node mà không nạp supabase.js.

// Đổi một dòng seed_log mới cộng thành lý do tiếng Việt đúng mục 2.17.
export function getSeedReasonLabel(item) {
  if (!item) return ''
  if (item.reason === 'entry') return item.amount === 5 ? 'Bài nhật ký đầu tiên hôm nay' : 'Viết bù trong 3 ngày'
  if (item.reason === 'answer') return item.amount === 3 ? 'Trả lời câu hỏi hôm nay' : 'Trả lời bù'
  if (item.reason === 'character') return 'Nhân vật mới'
  return ''
}

// Tách các khoản vừa cộng thành:
// - current: khoản của bài/câu trả lời ở `day` hoặc nhân vật vừa mở trong `newGuests`
// - backfillAmount: tổng hạt cộng thêm cho các ngày/nhân vật cũ trước đó
export function summarizeSeedReward(result, { day = null, reason = null, newGuests = [] } = {}) {
  const added = Array.isArray(result?.added) ? result.added : []
  const newSet = new Set(newGuests)
  const current = []
  let backfillAmount = 0

  for (const item of added) {
    const isCurrentDay = Boolean(day && item.ref === day && (!reason || item.reason === reason))
    const isNewCharacter = item.reason === 'character' && newSet.has(item.ref)
    if (isCurrentDay || isNewCharacter) current.push(item)
    else backfillAmount += item.amount
  }

  const amount = current.reduce((sum, item) => sum + item.amount, 0)
  const lines = []
  for (const item of current) {
    const label = getSeedReasonLabel(item)
    if (label && !lines.includes(label)) lines.push(label)
  }

  return {
    total: typeof result?.total === 'number' ? result.total : null,
    amount,
    lines,
    backfillAmount,
  }
}

export function formatBackfillNotice(amount) {
  if (!amount || amount <= 0) return ''
  return `Bạn được ${amount} hạt giống cho những ngày đã viết.`
}
