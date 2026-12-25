// Những chỗ còn chữ mới chỉ có trên máy này, chưa lên được Supabase.
// Dùng khi đăng xuất và khi tải dữ liệu về máy.
import { formatShortDay } from './dates.js'
import { getSlotName, listDraftCopies } from './draftCopies.js'
import { listCopies } from './localCopies.js'

// Mỗi chỗ còn chữ chưa lưu: { to, label } để người dùng mở lại đúng chỗ đó.
export function listUnsaved(userId) {
  const entries = listCopies(userId).map(({ id, draftKey, fields }) => ({
    to: id ? `/nhat-ky/${id}/sua` : `/nhat-ky/viet?tam=${draftKey}`,
    label: `Bài nhật ký “${fields.title.trim() || 'Không có tiêu đề'}”`,
  }))
  const places = {}
  for (const { slot } of listDraftCopies(userId)) {
    const { kind, question_date: day, letter_id: letterId } = slot
    if (kind === 'answer') places[getSlotName(slot)] = { to: `/cau-hoi?ngay=${day}`, label: `Câu trả lời ngày ${formatShortDay(day)}` }
    if (kind === 'letter') places[getSlotName(slot)] = { to: '/thu/viet', label: 'Thư đang viết dở' }
    if (kind === 'reply') places[getSlotName(slot)] = { to: `/thu/${letterId}`, label: 'Phản hồi một lá thư' }
  }
  return [...entries, ...Object.values(places)]
}
