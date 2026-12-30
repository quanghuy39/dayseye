// Dữ liệu và hàm thuần cho trang Kỷ niệm (/ky-niem, mục 2.24).
// - Danh sách nhẹ tải đủ mọi dòng kể cả khi > 1.000 bài (phân trang từng lô 1.000 dòng).
// - Rút tờ nào mới tải nội dung tờ đó.
// - Ghim lưu ở profiles.pinned_notes dạng "entry:<id>" hoặc "answer:<id>", tối đa 12.
import {
  formatMemoryAge,
  makeMemoryKey,
  MAX_PINNED_NOTES,
  MEMORIES_OPEN_DAYS,
  parseMemoryKey,
  pickNextMemory,
} from './memoryMath.js'
import { supabase } from './supabase.js'
import { getVaultState, isRowLockedByArchivedKey, openData } from './vault.js'

export { formatMemoryAge, makeMemoryKey, MAX_PINNED_NOTES, MEMORIES_OPEN_DAYS, parseMemoryKey, pickNextMemory }

const PAGE_SIZE = 1000

// Nhớ ngày đã mở trang Kỷ niệm trên máy đang dùng để tắt chấm đỏ.
function seenStorageKey(userId) {
  return `dayseye:memories-seen:${userId || 'anon'}`
}

export function getMemoriesSeenDay(userId) {
  try {
    return localStorage.getItem(seenStorageKey(userId)) || ''
  } catch {
    return ''
  }
}

export function markMemoriesSeen(userId, today) {
  try {
    localStorage.setItem(seenStorageKey(userId), today)
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage.
  }
}

async function fetchAllPages(buildQuery) {
  const all = []
  let from = 0
  while (true) {
    const { data, error } = await buildQuery(from, from + PAGE_SIZE - 1)
    if (error) throw error
    const rows = data ?? []
    all.push(...rows)
    if (rows.length < PAGE_SIZE) break
    from += PAGE_SIZE
  }
  return all
}

// Lấy mọi cảm xúc (kể cả cảm xúc đã ẩn) để lọc trong hũ Kỷ niệm.
export async function getAllMoods() {
  const { data, error } = await supabase
    .from('moods')
    .select('id, name, flower, color, face, position, is_hidden')
    .order('position')
    .order('id')
  if (error) throw error
  return openData(data ?? [])
}

// Tải danh sách nhẹ (id, ngày, cảm xúc) của mọi bài hoàn thành và câu trả lời trước hôm nay.
// Nếu tài khoản có chìa archived thì bỏ qua các dòng đang khóa bằng chìa cũ.
export async function getMemoryIndex(today) {
  const hasArchived = getVaultState().archivedKeyIds.size > 0
  const [entries, answers] = await Promise.all([
    fetchAllPages((from, to) =>
      supabase
        .from('entries')
        .select(hasArchived ? 'id, entry_date, mood_id, title, content_text' : 'id, entry_date, mood_id')
        .eq('status', 'done')
        .is('deleted_at', null)
        .lt('entry_date', today)
        .order('entry_date', { ascending: false })
        .order('id', { ascending: true })
        .range(from, to),
    ),
    fetchAllPages((from, to) =>
      supabase
        .from('answers')
        .select(hasArchived ? 'id, question_date, content' : 'id, question_date')
        .lt('question_date', today)
        .order('question_date', { ascending: false })
        .order('id', { ascending: true })
        .range(from, to),
    ),
  ])

  const entryItems = entries
    .filter((row) => !hasArchived || !isRowLockedByArchivedKey(row))
    .map((row) => ({
      key: makeMemoryKey('entry', row.id),
      kind: 'entry',
      id: row.id,
      date: row.entry_date,
      mood_id: row.mood_id ?? null,
    }))
  const answerItems = answers
    .filter((row) => !hasArchived || !isRowLockedByArchivedKey(row))
    .map((row) => ({
      key: makeMemoryKey('answer', row.id),
      kind: 'answer',
      id: row.id,
      date: row.question_date,
      mood_id: null,
    }))
  return [...entryItems, ...answerItems]
}

// Rút tờ nào mới tải nội dung đầy đủ của tờ đó.
export async function getMemoryDetail(key) {
  const parsed = typeof key === 'string' ? parseMemoryKey(key) : key
  if (!parsed) return null

  if (parsed.kind === 'entry') {
    const { data: raw, error } = await supabase
      .from('entries')
      .select('id, title, content_text, entry_date, published_at, mood:moods(id, name, flower, color, face, position)')
      .eq('id', parsed.id)
      .eq('status', 'done')
      .is('deleted_at', null)
      .maybeSingle()
    if (error) throw error
    if (!raw) return null
    const data = await openData(raw)
    if (data._locked || data._corrupted) return null
    return {
      key: makeMemoryKey('entry', data.id),
      kind: 'entry',
      id: data.id,
      date: data.entry_date,
      publishedAt: data.published_at ?? null,
      title: data.title ?? '',
      text: data.content_text || '',
      mood: data.mood ?? null,
    }
  }

  const { data: raw, error } = await supabase
    .from('answers')
    .select('id, question_date, question_position, content')
    .eq('id', parsed.id)
    .maybeSingle()
  if (error) throw error
  if (!raw) return null
  const data = await openData(raw)
  if (data._locked || data._corrupted) return null

  const { data: q } = await supabase
    .from('questions')
    .select('text')
    .eq('position', data.question_position)
    .maybeSingle()

  return {
    key: makeMemoryKey('answer', data.id),
    kind: 'answer',
    id: data.id,
    date: data.question_date,
    title: q?.text || `Câu hỏi ngày ${data.question_date}`,
    text: data.content || '',
    mood: null,
  }
}

// Tải thẻ cho các mục đã ghim. Bài đã xóa không hiện và không báo lỗi; khôi phục bài thì hiện lại.
export async function getPinnedCards(pinnedKeys = []) {
  const parsedList = pinnedKeys.map(parseMemoryKey).filter(Boolean)
  if (parsedList.length === 0) return []

  const entryIds = parsedList.filter((p) => p.kind === 'entry').map((p) => p.id)
  const answerIds = parsedList.filter((p) => p.kind === 'answer').map((p) => p.id)

  const [entriesRes, answersRes] = await Promise.all([
    entryIds.length > 0
      ? supabase
          .from('entries')
          .select('id, title, entry_date, published_at, mood:moods(id, name, flower, color, face, position)')
          .eq('status', 'done')
          .is('deleted_at', null)
          .in('id', entryIds)
      : { data: [], error: null },
    answerIds.length > 0
      ? supabase
          .from('answers')
          .select('id, question_date, question_position')
          .in('id', answerIds)
      : { data: [], error: null },
  ])
  if (entriesRes.error) throw entriesRes.error
  if (answersRes.error) throw answersRes.error

  const positions = [...new Set((answersRes.data ?? []).map((a) => a.question_position))]
  const qMap = new Map()
  if (positions.length > 0) {
    const { data: qs } = await supabase.from('questions').select('position, text').in('position', positions)
    for (const q of qs ?? []) qMap.set(q.position, q.text)
  }

  const byKey = new Map()
  for (const row of entriesRes.data ?? []) {
    const key = makeMemoryKey('entry', row.id)
    byKey.set(key, { key, kind: 'entry', id: row.id, date: row.entry_date, publishedAt: row.published_at ?? null, title: row.title ?? '', mood: row.mood ?? null })
  }
  for (const row of answersRes.data ?? []) {
    const key = makeMemoryKey('answer', row.id)
    byKey.set(key, {
      key,
      kind: 'answer',
      id: row.id,
      date: row.question_date,
      title: qMap.get(row.question_position) || `Câu hỏi ngày ${row.question_date}`,
      mood: null,
    })
  }

  return pinnedKeys.map((k) => byKey.get(k)).filter(Boolean)
}
