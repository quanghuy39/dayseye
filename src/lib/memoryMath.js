// Hàm thuần cho trang Kỷ niệm (mục 2.24). Không gọi Supabase để kiểm tra được bằng npm test.

export const MEMORIES_OPEN_DAYS = 30
export const MAX_PINNED_NOTES = 12

export function makeMemoryKey(kind, id) {
  return `${kind}:${id}`
}

export function parseMemoryKey(raw) {
  if (typeof raw !== 'string') return null
  const idx = raw.indexOf(':')
  if (idx <= 0) return null
  const kind = raw.slice(0, idx)
  const id = raw.slice(idx + 1)
  if ((kind !== 'entry' && kind !== 'answer') || !id) return null
  return { kind, id }
}

// Tính khoảng cách thời gian dạng dễ đọc từ ngày cũ tới hôm nay.
export function formatMemoryAge(dateStr, todayStr) {
  const [y1, m1, d1] = String(dateStr).split('-').map(Number)
  const [y2, m2, d2] = String(todayStr).split('-').map(Number)
  const days = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000)
  if (days <= 0) return 'hôm nay'
  if (days === 1) return 'hôm qua'
  if (days < 14) return `${days} ngày trước`
  if (days < 45) return `${Math.round(days / 7)} tuần trước`
  if (days < 330) return `${Math.max(1, Math.round(days / 30))} tháng trước`
  return `${Math.max(1, Math.round(days / 365))} năm trước`
}

// Hàm thuần rút ngẫu nhiên một tờ:
//   - moodId: có thì chỉ lọc nhật ký có mood_id khớp.
//   - Không trùng tờ vừa xem (lastKey) nếu còn hơn 1 tờ hợp lệ.
//   - Rút hết một lượt (seenKeys) mới lặp lại.
export function pickNextMemory(items, { moodId = '', lastKey = '', seenKeys = [], rand = Math.random } = {}) {
  const filtered = moodId
    ? items.filter((it) => it.kind === 'entry' && it.mood_id === moodId)
    : items
  if (filtered.length === 0) return { item: null, nextSeenKeys: [] }

  const validKeys = new Set(filtered.map((it) => it.key))
  let nextSeen = seenKeys.filter((k) => validKeys.has(k))
  const seenSet = new Set(nextSeen)

  let pool = filtered.filter((it) => !seenSet.has(it.key))
  if (pool.length === 0) {
    nextSeen = []
    pool = filtered.length > 1 ? filtered.filter((it) => it.key !== lastKey) : filtered
  } else if (pool.length > 1 && lastKey) {
    const noRepeat = pool.filter((it) => it.key !== lastKey)
    if (noRepeat.length > 0) pool = noRepeat
  }

  const idx = Math.floor(rand() * pool.length) % pool.length
  const chosen = pool[idx]
  return { item: chosen, nextSeenKeys: [...nextSeen, chosen.key] }
}
