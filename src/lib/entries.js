// Mọi câu lệnh đọc, ghi bài nhật ký trên Supabase. Có lỗi thì ném ra (throw) để nơi gọi xử lý.
// Không bao giờ gửi user_id và published_at, database tự ghi hai cột này.
import { normalize, toRow } from './entryFields.js'
import { nextMonth } from './dates.js'
import { supabase } from './supabase.js'

export const PAGE_SIZE = 30

const SAVED_COLUMNS =
  'id, title, content, content_text, entry_date, category_id, mood_id, status, published_at, updated_at'
const LIST_COLUMNS =
  'id, title, content_text, entry_date, published_at, updated_at, category:categories(name, color), mood:moods(name, flower, color, face)'

// Quá 15 giây không có trả lời thì coi như mất mạng, để trang không chờ mãi.
async function run(query) {
  const { data, error, count } = await query.abortSignal(AbortSignal.timeout(15000))
  if (error) throw error
  return { data, count }
}

// Id trên địa chỉ trang do người dùng gõ được, sai dạng thì khỏi hỏi database.
export function isId(text) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(text)
}

// Các lệnh mà bộ tự lưu (entrySaver.js) cần.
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
    const row = { ...toRow(fields, draftKey), ...(status && { status }) }
    const { data } = await run(supabase.from('entries').insert(row).select(SAVED_COLUMNS))
    return data[0]
  },

  // Chỉ sửa khi updated_at vẫn như lần cuối máy này biết. Nếu bài vừa bị sửa ở máy khác
  // thì không dòng nào khớp, hàm trả về undefined và không ghi đè.
  async update({ id, draftKey, updatedAt, fields, status }) {
    const row = { ...toRow(fields, draftKey), ...(status && { status }) }
    const { data } = await run(
      supabase.from('entries').update(row).eq('id', id).eq('updated_at', updatedAt).select(SAVED_COLUMNS),
    )
    return data[0]
  },
}

export async function deleteEntry(id) {
  await run(supabase.from('entries').delete().eq('id', id))
}

// Tìm và lọc bài đã hoàn thành, trên toàn bộ bài. offset là số bài đã tải.
export async function searchEntries({ text, category, month, mood }, offset) {
  let query = supabase.from('entries').select(LIST_COLUMNS, { count: 'exact' }).eq('status', 'done')
  if (category) query = query.eq('category_id', category)
  if (mood) query = query.eq('mood_id', mood)
  if (month) query = query.gte('entry_date', `${month}-01`).lt('entry_date', `${nextMonth(month)}-01`)
  if (text) {
    const pattern = toPattern(text)
    query = query.or(`title.imatch.${pattern},content_text.imatch.${pattern}`)
  }
  const { data, count } = await run(
    query
      .order('entry_date', { ascending: false })
      .order('published_at', { ascending: false })
      .order('id', { ascending: false }) // hai bài trùng cả ngày lẫn giờ vẫn luôn theo một thứ tự
      .range(offset, offset + PAGE_SIZE - 1),
  )
  return { entries: data, count }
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
      .order('updated_at', { ascending: false }),
  )
  return data
}

// Ngày của bài cũ nhất, để biết danh sách tháng bắt đầu từ đâu.
export async function getOldestDay() {
  const { data } = await run(
    supabase.from('entries').select('entry_date').eq('status', 'done').order('entry_date').limit(1),
  )
  return data[0]?.entry_date ?? null
}

export async function getEntryToRead(id) {
  if (!isId(id)) return null
  const { data } = await run(supabase.from('entries').select(`${LIST_COLUMNS}, content, status`).eq('id', id))
  return data[0] ?? null
}

// Bài liền trước (cũ hơn) và liền sau (mới hơn) của một bài, theo đúng thứ tự của danh sách.
export async function getNeighbors(entry) {
  async function findNext(compare, ascending) {
    const { id, entry_date: day, published_at: time } = entry
    const { data } = await run(
      supabase
        .from('entries')
        .select('id, title')
        .eq('status', 'done')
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
