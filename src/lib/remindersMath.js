// Hàm thuần cho Cây nhắc nhở (mục 2.29): điều kiện mở khóa, chọn 12 tờ trên cây,
// rút ngẫu nhiên cùng loại, xếp táo vừa lòng rổ, chọn lời nhắc mỗi ngày.
// Không gọi Supabase nên kiểm tra được bằng npm test.

export const REMINDER_OPEN_DAYS = 5
export const BASKET_OPEN_STREAK = 7
export const DAILY_NOTE_OPEN_COUNT = 5
export const MAX_NOTE_KINDS = 12
export const MAX_TREE_NOTES = 12

export const NOTE_KIND_COLORS = [
  '#FFE09A',
  '#F3B8C6',
  '#C9DDF5',
  '#DDE3B5',
  '#E3DAFF',
  '#F7C3A8',
  '#BFE3DA',
  '#FFFDF6',
]

// Chưa tải xong số ngày hoặc chuỗi thì trả loading: true để không báo sai là chưa mở khóa.
export function getReminderUnlockState({
  writtenCount,
  longestStreak,
  currentStreak,
  notesCount = 0,
  achievementsCount = 0,
  dailyNoteUnlocked = false,
}) {
  if (writtenCount === null || writtenCount === undefined || longestStreak === null || longestStreak === undefined) {
    return {
      loading: true,
      treeOpen: null,
      basketOpen: null,
      dailyOpen: Boolean(dailyNoteUnlocked),
      daysRemaining: 0,
      streakDisplay: 0,
    }
  }
  const treeOpen = writtenCount >= REMINDER_OPEN_DAYS || notesCount > 0 || achievementsCount > 0
  const basketOpen = longestStreak >= BASKET_OPEN_STREAK || achievementsCount > 0
  const dailyOpen = Boolean(dailyNoteUnlocked) || notesCount >= DAILY_NOTE_OPEN_COUNT
  return {
    loading: false,
    treeOpen,
    basketOpen,
    dailyOpen,
    daysRemaining: Math.max(0, REMINDER_OPEN_DAYS - writtenCount),
    streakDisplay: Math.min(BASKET_OPEN_STREAK, Math.max(0, currentStreak ?? 0)),
  }
}

// Lấy tối đa 12 lời mới nhất, nhưng mọi loại đang có lời nhắc đều có ít nhất một tờ trên cây.
// notes phải xếp mới nhất đứng trước.
export function pickTreeNotes(notes, kinds = []) {
  if (!Array.isArray(notes) || notes.length === 0) return []
  const selected = notes.slice(0, MAX_TREE_NOTES)
  if (notes.length <= MAX_TREE_NOTES) return selected

  const usedIds = new Set(selected.map((n) => n.id))
  for (const kind of kinds) {
    const firstOfKind = notes.find((n) => n.kind_id === kind.id)
    if (!firstOfKind) continue
    if (selected.some((n) => n.kind_id === kind.id)) continue
    for (let j = selected.length - 1; j >= 0; j--) {
      const kId = selected[j].kind_id
      if (selected.filter((n) => n.kind_id === kId).length > 1) {
        usedIds.delete(selected[j].id)
        selected[j] = firstOfKind
        usedIds.add(firstOfKind.id)
        break
      }
    }
  }
  return selected
}

// Rút ngẫu nhiên một lời khác cùng loại, không lặp lại lời vừa xem nếu còn lựa chọn khác.
export function pickNextSameKindNote(notes, kindId, lastNoteId, rand = Math.random) {
  const sameKind = (notes ?? []).filter((n) => n.kind_id === kindId)
  if (sameKind.length === 0) return null
  if (sameKind.length === 1) return sameKind[0]
  const pool = sameKind.filter((n) => n.id !== lastNoteId)
  if (pool.length === 0) return sameKind[0]
  return pool[Math.floor(rand() * pool.length) % pool.length]
}

// Chạm một tờ trên cây (mục 2.29):
// - Khi <= 12 lời hoặc lần đầu chạm tờ đó: hiện lời của chính tờ đó.
// - Khi > 12 lời và chạm lại đúng tờ vừa chạm: rút ngẫu nhiên lời khác cùng loại (không lặp lời vừa xem).
export function pickTreeTapNote(notes, tappedNote, lastTap, rand = Math.random) {
  if (!tappedNote) return { note: null, nextTap: null }
  if ((notes?.length ?? 0) <= MAX_TREE_NOTES || lastTap?.tappedId !== tappedNote.id) {
    return {
      note: tappedNote,
      nextTap: { tappedId: tappedNote.id, shownId: tappedNote.id },
    }
  }
  const picked = pickNextSameKindNote(notes, tappedNote.kind_id, lastTap.shownId, rand) ?? tappedNote
  return {
    note: picked,
    nextTap: { tappedId: tappedNote.id, shownId: picked.id },
  }
}

// Chọn ngẫu nhiên một lời nhắc mỗi ngày.
export function pickDailyNote(notes, rand = Math.random) {
  if (!Array.isArray(notes) || notes.length === 0) return null
  return notes[Math.floor(rand() * notes.length) % notes.length]
}

// Hàm pha màu tối hơn cho góc gập giấy nhắc nhở (không dùng gradient).
export function shadeHex(hex, factor = 0.86) {
  const clean = String(hex || '#FFE09A').replace('#', '')
  if (clean.length !== 6) return '#dbc282'
  const ch = [0, 2, 4].map((i) =>
    Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(i, i + 2), 16) * factor)))
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${ch.join('')}`
}

const mix = (a, b, t) => a + (b - a) * t

// Xếp táo vừa khít lòng rổ (công thức từ bản mẫu): thử cỡ lớn trước, nhỏ dần đến minSize (78px / 54px).
// Trả về { size, rows: [[y, count], ...], cap }.
export function packApples({ by, hb, U, ph }, count) {
  const bot = by - hb * U * 0.085
  const innerH = hb * U * 0.86
  const iw = (y) => 2 * U * mix(35, 42.5, Math.max(0, Math.min(1, (bot - y) / (hb * U))))

  const buildRows = (size) => {
    const rows = []
    for (let k = 0; ; k++) {
      const y = bot - size * (0.5 + k * 0.8)
      if (bot - y + size * 0.4 > innerH) break
      const m0 = Math.max(1, Math.floor(iw(bot - size * 0.5) / (size * 0.95)))
      const fit = Math.floor(iw(y) / (size * 0.95))
      const m = k % 2 ? (fit > m0 ? m0 + 1 : Math.max(1, m0 - 1)) : m0
      rows.push([y, m])
    }
    return rows
  }

  const maxSize = iw(bot) / (ph ? 3 : 4.1)
  const minSize = ph ? 54 : 78
  let size = Math.max(minSize, maxSize)
  let rows = buildRows(size)
  let cap = rows.reduce((sum, [, m]) => sum + m, 0)
  while (cap < count && size > minSize) {
    size = Math.max(minSize, size - 4)
    rows = buildRows(size)
    cap = rows.reduce((sum, [, m]) => sum + m, 0)
  }
  return { size, rows, cap: Math.max(1, cap) }
}
