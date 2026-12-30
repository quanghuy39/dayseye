// Danh sách bản nháp, gộp từ hai nơi: Supabase và bản tạm trên máy này.
import { getDrafts } from './entries.js'
import { listCopies } from './localCopies.js'

// Mỗi bản nháp có dạng { id, draftKey, savedAt, day, title, text }. Chỉ có trên máy này thì id trống.
function fromSupabase(row) {
  return {
    id: row.id,
    draftKey: row.draftKey,
    savedAt: row.updated_at,
    day: row.entry_date,
    title: row.title,
    text: row.content_text,
  }
}

function fromLocalCopy({ id, draftKey, savedAt, fields }) {
  return { id, draftKey, savedAt, day: fields.entry_date, title: fields.title, text: fields.content_text }
}

// Mới nhất đứng trước. Bài có cả ở hai nơi thì lấy chữ của bản tạm, vì đó là phần chưa lưu xong.
// Bỏ qua bản nháp đang khóa bằng chìa cũ hoặc hỏng.
export function mergeDrafts(rows, copies) {
  const drafts = rows.filter((row) => !row._locked && !row._corrupted).map(fromSupabase)
  for (const copy of copies) {
    if (copy.status !== 'draft') continue
    const index = drafts.findIndex((draft) => draft.id === copy.id || draft.draftKey === copy.draftKey)
    if (index === -1) drafts.push(fromLocalCopy(copy))
    else drafts[index] = { ...fromLocalCopy(copy), id: drafts[index].id }
  }
  return drafts.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt))
}

export async function getAllDrafts(userId) {
  return mergeDrafts(await getDrafts(), listCopies(userId))
}

// Bản nháp mới nhất để hỏi khi mở trang viết. Mất mạng thì chỉ tìm trong bản tạm.
export async function getLatestDraft(userId) {
  const copies = listCopies(userId) // đọc trước khi chờ, để không lẫn bài vừa bắt đầu gõ
  const rows = await getDrafts().catch(() => [])
  return mergeDrafts(rows, copies)[0] ?? null
}
