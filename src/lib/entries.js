// Mọi câu lệnh đọc, ghi bài nhật ký trên Supabase. Có lỗi thì ném ra (throw) để nơi gọi xử lý.
// Không bao giờ gửi user_id và published_at, database tự ghi hai cột này.
// Bài đã xóa vẫn nằm trong bảng entries thêm 30 ngày và có deleted_at. Vì vậy mọi câu lệnh hiện bài,
// đếm bài đều phải có .is('deleted_at', null).
import { normalize, toRow } from './entryFields.js'
import { getLookbackDays, nextMonth } from './dates.js'
import { run, supabase } from './supabase.js'
import {
  buildEntryCryptoMeta,
  encryptEntryContent,
  encryptField,
  getVaultState,
  isRowLockedByArchivedKey,
} from './vault.js'

export const PAGE_SIZE = 30
const SEARCH_BATCH_SIZE = 200

// Cache danh sách bài đã mở khóa để tìm kiếm nhanh trên máy. Xóa khi bài đổi hoặc đăng xuất.
let searchCache = { userId: null, key: '', entries: null }

export function clearEntrySearchCache() {
  searchCache = { userId: null, key: '', entries: null }
}

async function encryptEntryRow(fields, draftKey, status) {
  const base = toRow(fields, draftKey)
  if ((base.title ?? '').length > 200) {
    throw { code: 'P0001', message: 'Tiêu đề tối đa 200 ký tự' }
  }
  const meta = await buildEntryCryptoMeta(base.title, base.content, base.content_text)
  const [title, content_text, content] = await Promise.all([
    encryptField(base.title),
    encryptField(base.content_text),
    encryptEntryContent(base.content),
  ])
  return {
    ...base,
    title,
    content_text,
    content,
    ...meta,
    ...(status && { status }),
  }
}

const SAVED_COLUMNS =
  'id, title, content, content_text, entry_date, category_id, mood_id, secondary_mood_ids, status, published_at, updated_at, deleted_at'
const LIST_COLUMNS =
  'id, title, content_text, entry_date, published_at, updated_at, secondary_mood_ids, category:categories(name, color), mood:moods(id, name, flower, color, face)'

// Id trên địa chỉ trang do người dùng gõ được, sai dạng thì khỏi hỏi database.
export function isId(text) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(text)
}

// Các lệnh mà bộ tự lưu (entrySaver.js) cần. get và findByDraftKey trả về cả bài đã xóa,
// để bộ tự lưu biết mà không ghi đè và không tạo thêm một bài trùng.
export const entryDb = {
  async get(id) {
    if (!isId(id)) return null
    const { data } = await run(supabase.from('entries').select(SAVED_COLUMNS).eq('id', id))
    return data[0] ?? null
  },

  async findByDraftKey(draftKey) {
    const { data } = await run(
      supabase.from('entries').select(SAVED_COLUMNS).eq('content->>draftKey', draftKey).limit(1),
    )
    return data[0] ?? null
  },

  async insert({ draftKey, fields, status }) {
    const row = await encryptEntryRow(fields, draftKey, status)
    try {
      const { data } = await run(supabase.from('entries').insert(row).select(SAVED_COLUMNS))
      clearEntrySearchCache()
      return data[0]
    } catch (error) {
      if (error.code === '23505') return undefined // đã có bài mang draftKey này, bộ tự lưu sẽ tìm lại bài đó
      throw error
    }
  },

  // Chỉ sửa khi updated_at vẫn như lần cuối máy này biết. Nếu bài vừa bị sửa ở máy khác
  // thì không dòng nào khớp, hàm trả về undefined và không ghi đè.
  async update({ id, draftKey, updatedAt, fields, status }) {
    const row = await encryptEntryRow(fields, draftKey, status)
    const { data } = await run(
      supabase.from('entries').update(row).eq('id', id).eq('updated_at', updatedAt).select(SAVED_COLUMNS),
    )
    if (data[0]) clearEntrySearchCache()
    return data[0]
  },

  // Cất bản đang có trên Supabase vào "Bản cũ", gọi trước khi ghi đè.
  async keepCurrentVersion(id) {
    await run(supabase.rpc('keep_current_version', { p_entry_id: id }))
  },
}

// ĐÃ XÓA GẦN ĐÂY. Khi xóa bài, trang web gọi moveToTrash trong trash.js, không gọi thẳng trashEntry.

export async function trashEntry(id) {
  await run(supabase.rpc('trash_entry', { p_id: id }))
  clearEntrySearchCache()
}

export async function restoreEntry(id) {
  await run(supabase.rpc('restore_entry', { p_id: id }))
  clearEntrySearchCache()
}

export async function purgeEntry(id) {
  await run(supabase.rpc('purge_entry', { p_id: id }))
  clearEntrySearchCache()
}

export async function getTrash() {
  const { data } = await run(
    supabase
      .from('entries')
      .select('id, title, content_text, entry_date, published_at, status, deleted_at, secondary_mood_ids, mood:moods(id, name, flower, color, face)')
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false }),
  )
  return data
}

// BẢN CŨ của một bài, mới nhất đứng trước.

export async function getVersions(entryId) {
  const { data } = await run(
    supabase
      .from('entry_versions')
      .select('id, title, content, content_text, saved_at')
      .eq('entry_id', entryId)
      .order('created_at', { ascending: false }),
  )
  return data
}

export async function restoreVersion(id) {
  await run(supabase.rpc('restore_version', { p_version_id: id }))
  clearEntrySearchCache()
}

function buildFilteredDoneQuery({ category, month, mood }, selectCols = LIST_COLUMNS, selectOpts = undefined) {
  let query = supabase
    .from('entries')
    .select(selectCols, selectOpts)
    .eq('status', 'done')
    .is('deleted_at', null)
  if (category) query = query.eq('category_id', category)
  if (mood) query = query.eq('mood_id', mood)
  if (month) query = query.gte('entry_date', `${month}-01`).lt('entry_date', `${nextMonth(month)}-01`)
  return query
    .order('entry_date', { ascending: false })
    .order('published_at', { ascending: false })
    .order('id', { ascending: false })
}

// Đếm số bài hoàn thành đang bị khóa bằng chìa cũ (archived) để hiện khung "X bài cũ đang khóa".
export async function countLockedEntries() {
  const { archivedKeyIds } = getVaultState()
  if (archivedKeyIds.size === 0) return 0
  let locked = 0
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from('entries')
      .select('id, title, content_text')
      .eq('status', 'done')
      .is('deleted_at', null)
      .order('id', { ascending: true })
      .range(from, from + 999)
    if (error) throw error
    if (!data || data.length === 0) break
    for (const row of data) {
      if (isRowLockedByArchivedKey(row)) locked += 1
    }
    if (data.length < 1000) break
  }
  return locked
}

// Tìm và lọc bài đã hoàn thành, trên toàn bộ bài. offset là số dòng đã đọc từ database.
// Không có từ khóa: phân trang theo offset thật từ database, bỏ qua bài khóa bằng chìa archived và đọc tiếp
// tới khi đủ PAGE_SIZE bài đọc được hoặc hết bảng. Số bài khi đang lọc không tính bài khóa.
export async function searchEntries({ text, category, month, mood }, offset, { onProgress, signal } = {}) {
  const cleanText = normalize(String(text ?? '').trim()).toLowerCase()
  const hasArchived = getVaultState().archivedKeyIds.size > 0

  if (!cleanText) {
    if (!hasArchived) {
      const { data, count } = await run(
        buildFilteredDoneQuery({ category, month, mood }, LIST_COLUMNS, { count: 'exact' }).range(
          offset,
          offset + PAGE_SIZE - 1,
        ),
      )
      const list = data ?? []
      const nextOffset = offset + list.length
      return { entries: list, count: count ?? list.length, nextOffset, hasMore: nextOffset < (count ?? 0) }
    }

    // Khi có chìa archived: đọc từng lô từ offset cho tới khi gom đủ PAGE_SIZE bài đọc được hoặc hết bảng.
    const visible = []
    let cursor = offset
    let reachedEnd = false
    while (visible.length < PAGE_SIZE) {
      if (signal?.aborted) throw new Error('Đã hủy')
      const { data } = await run(
        buildFilteredDoneQuery({ category, month, mood }, LIST_COLUMNS).range(cursor, cursor + PAGE_SIZE * 2 - 1),
      )
      const batch = data ?? []
      if (batch.length === 0) {
        reachedEnd = true
        break
      }
      for (const row of batch) {
        cursor += 1
        if (!row._locked) {
          visible.push(row)
          if (visible.length >= PAGE_SIZE) break
        }
      }
      if (batch.length < PAGE_SIZE * 2 && visible.length < PAGE_SIZE) {
        reachedEnd = true
        break
      }
    }

    // Đếm chính xác số bài đọc được theo bộ lọc hiện tại (không tính bài khóa).
    let readableCount = 0
    for (let from = 0; ; from += 1000) {
      const { data: raw } = await supabase
        .from('entries')
        .select('id, title, content_text')
        .eq('status', 'done')
        .is('deleted_at', null)
        .match({
          ...(category && { category_id: category }),
          ...(mood && { mood_id: mood }),
        })
        .gte('entry_date', month ? `${month}-01` : '1900-01-01')
        .lt('entry_date', month ? `${nextMonth(month)}-01` : '2999-01-01')
        .order('id', { ascending: true })
        .range(from, from + 999)
      if (!raw || raw.length === 0) break
      for (const r of raw) {
        if (!isRowLockedByArchivedKey(r)) readableCount += 1
      }
      if (raw.length < 1000) break
    }

    return {
      entries: visible,
      count: readableCount,
      nextOffset: cursor,
      hasMore: !reachedEnd && visible.length === PAGE_SIZE && readableCount > visible.length,
    }
  }

  const { userId } = getVaultState()
  const filterKey = JSON.stringify({ category: category || '', month: month || '', mood: mood || '' })
  let pool = searchCache.userId === userId && searchCache.key === filterKey ? searchCache.entries : null

  if (!pool) {
    const { count: totalCount } = await run(
      buildFilteredDoneQuery({ category, month, mood }, 'id', { count: 'exact', head: true }),
    )
    const total = totalCount ?? 0
    pool = []
    onProgress?.({ loaded: 0, total })

    for (let from = 0; ; from += SEARCH_BATCH_SIZE) {
      if (signal?.aborted) throw new Error('Đã hủy')
      const { data } = await run(
        buildFilteredDoneQuery({ category, month, mood }, LIST_COLUMNS).range(from, from + SEARCH_BATCH_SIZE - 1),
      )
      if (!data || data.length === 0) break
      pool.push(...data)
      onProgress?.({ loaded: Math.min(pool.length, total || pool.length), total: total || pool.length })
      if (data.length < SEARCH_BATCH_SIZE) break
    }
    searchCache = { userId, key: filterKey, entries: pool }
  }

  const matched = pool.filter((entry) => {
    if (entry._locked || entry._corrupted) return false
    const t = normalize(entry.title ?? '').toLowerCase()
    const c = normalize(entry.content_text ?? '').toLowerCase()
    return t.includes(cleanText) || c.includes(cleanText)
  })
  const slice = matched.slice(offset, offset + PAGE_SIZE)
  return {
    entries: slice,
    count: matched.length,
    nextOffset: offset + slice.length,
    hasMore: offset + slice.length < matched.length,
  }
}

// Đổi từ khóa thành mẫu tìm kiếm (biểu thức chính quy), không phân biệt chữ hoa và chữ thường.
// Bước 1: thêm dấu \ trước các ký tự đặc biệt để database hiểu là chữ bình thường.
// Bước 2: đặt trong dấu ngoặc kép để dấu phẩy và dấu ngoặc trong từ khóa không bị hiểu là cú pháp.
export function toPattern(text) {
  const literal = normalize(text.trim()).replace(/[\\^$.|?*+()[\]{}]/g, '\\$&')
  return `"${literal.replace(/[\\"]/g, '\\$&')}"`
}

// Các bản nháp trên Supabase, mới sửa đứng trước.
export async function getDrafts() {
  const { data } = await run(
    supabase
      .from('entries')
      .select(`${LIST_COLUMNS}, draftKey:content->>draftKey`)
      .eq('status', 'draft')
      .is('deleted_at', null)
      .order('updated_at', { ascending: false }),
  )
  return data
}

// Ngày của bài cũ nhất, để biết danh sách tháng bắt đầu từ đâu.
export async function getOldestDay() {
  const { data } = await run(
    supabase
      .from('entries')
      .select('entry_date')
      .eq('status', 'done')
      .is('deleted_at', null)
      .order('entry_date')
      .limit(1),
  )
  return data[0]?.entry_date ?? null
}

// KHU VƯỜN VÀ LỊCH VIẾT

// Bài hoàn thành trong một tháng, bài xong trước đứng trước. Không tải nội dung cho nhẹ.
export async function getMonthEntries(month) {
  const { data } = await run(
    supabase
      .from('entries')
      .select('id, title, entry_date, published_at, text_length, mood:moods(id, name, flower, color, face, position)')
      .eq('status', 'done')
      .is('deleted_at', null)
      .gte('entry_date', `${month}-01`)
      .lt('entry_date', `${nextMonth(month)}-01`)
      .order('published_at'),
  )
  return data
}

// Bài hoàn thành của một ngày cụ thể, dùng cho hộp báo sau khi hoàn thành bài (mục 2.28).
export async function getDayEntries(day) {
  const { data } = await run(
    supabase
      .from('entries')
      .select('id, entry_date, published_at, text_length, mood:moods(id, name, flower, color, face, position)')
      .eq('status', 'done')
      .is('deleted_at', null)
      .eq('entry_date', day)
      .order('published_at'),
  )
  return data
}

// Mọi ngày đã viết (written) và mọi ngày đúng ngày (on_time), từ cũ đến mới, tính cả câu trả lời.
export async function getWrittenDays() {
  const { data } = await run(supabase.rpc('get_written_days'))
  return data
}

// Bài nhìn lại (mục 2.23): trả về tối đa 2 bài (năm trước và tháng trước nếu có).
// Cùng ngày có nhiều bài thì lấy bài hoàn thành sau cùng. Bỏ qua nháp và bài đã xóa.
export async function getLookbackEntries(today) {
  const { yearAgo, monthAgo } = getLookbackDays(today)
  const targetDays = [yearAgo, monthAgo].filter(Boolean)
  if (targetDays.length === 0) return []

  const { data } = await run(
    supabase
      .from('entries')
      .select('id, title, entry_date, published_at, mood:moods(id, name, flower, color, face, position)')
      .eq('status', 'done')
      .is('deleted_at', null)
      .in('entry_date', targetDays)
      .order('published_at', { ascending: false }),
  )
  const rows = (data ?? []).filter((item) => !item._locked && !item._corrupted)
  const result = []
  const fromYear = yearAgo ? rows.find((item) => item.entry_date === yearAgo) : null
  if (fromYear) result.push({ kind: 'year', entry: fromYear })
  const fromMonth = monthAgo ? rows.find((item) => item.entry_date === monthAgo) : null
  if (fromMonth) result.push({ kind: 'month', entry: fromMonth })
  return result
}

export async function getLookbackEntry(today) {
  const list = await getLookbackEntries(today)
  return list[0] ?? null
}

// Trả về cả bài đã xóa, trang đọc xem deleted_at để báo.
export async function getEntryToRead(id) {
  if (!isId(id)) return null
  const { data } = await run(supabase.from('entries').select(`${LIST_COLUMNS}, content, status, deleted_at`).eq('id', id))
  return data[0] ?? null
}

// Bài liền trước (cũ hơn) và liền sau (mới hơn) của một bài, theo đúng thứ tự của danh sách.
export async function getNeighbors(entry) {
  async function findNext(compare, ascending) {
    const { id, entry_date: day, published_at: time } = entry
    const { data } = await run(
      supabase
        .from('entries')
        .select('id, title, published_at, mood:moods(name, flower, color, face)')
        .eq('status', 'done')
        .is('deleted_at', null)
        .or(
          `entry_date.${compare}.${day},` +
            `and(entry_date.eq.${day},published_at.${compare}."${time}"),` +
            `and(entry_date.eq.${day},published_at.eq."${time}",id.${compare}.${id})`,
        )
        .order('entry_date', { ascending })
        .order('published_at', { ascending })
        .order('id', { ascending })
        .limit(1),
    )
    return data[0] ?? null
  }
  const [older, newer] = await Promise.all([findNext('lt', false), findNext('gt', true)])
  return { older, newer }
}
