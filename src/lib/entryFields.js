// Các hàm so sánh và chuyển đổi nội dung một bài. Không gọi Supabase nên kiểm tra được bằng npm test.
//
// "fields" là phần người dùng sửa được của một bài:
//   title, content (JSON của TipTap), content_text, entry_date, category_id, mood_id, secondary_mood_ids

const NAMES = ['title', 'content', 'content_text', 'entry_date', 'category_id', 'mood_id', 'secondary_mood_ids']

// Chuẩn hóa danh sách cảm xúc phụ: bỏ trùng và bỏ phần tử trùng cảm xúc chủ đạo.
export function cleanSecondaryMoods(list, primaryId) {
  if (!primaryId || !Array.isArray(list)) return []
  const seen = new Set([primaryId])
  const out = []
  for (const id of list) {
    if (id && !seen.has(id)) {
      seen.add(id)
      out.push(id)
    }
  }
  return out
}

export const EMPTY_CONTENT = { type: 'doc', content: [{ type: 'paragraph' }] }

// Một chữ có dấu có thể được ghi bằng hai cách khác nhau trong máy. NFC đưa về một cách duy nhất,
// để tìm "Buổi" luôn ra "Buổi" dù gõ trên iPhone hay Windows.
export function normalize(text) {
  return text.normalize('NFC')
}

export function isBlank(fields) {
  return !fields.title.trim() && !fields.content_text.trim()
}

// draftKey là mã riêng của mỗi bài, web tự đặt lúc bắt đầu viết và gửi kèm trong content.
// Khi mất mạng đúng lúc tạo bài, web dựa vào mã này để biết bài đã được tạo hay chưa,
// nhờ vậy không tạo hai dòng cho cùng một bài.
export function toRow(fields, draftKey) {
  const secondary_mood_ids = cleanSecondaryMoods(fields.secondary_mood_ids, fields.mood_id)
  return { ...fields, secondary_mood_ids, content: { ...fields.content, draftKey } }
}

export function fromRow(row) {
  const { draftKey, ...content } = row.content ?? EMPTY_CONTENT
  const fields = {}
  for (const name of NAMES) fields[name] = row[name]
  fields.secondary_mood_ids = cleanSecondaryMoods(row.secondary_mood_ids, row.mood_id)
  return { draftKey, fields: { ...fields, content } }
}

// Database trả JSON về với thứ tự khác lúc gửi, nên phải xếp lại tên theo thứ tự rồi mới so.
function toSortedText(value) {
  return JSON.stringify(value, (_, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => (a < b ? -1 : 1)))
      : item,
  )
}

export function sameFields(a, b) {
  return NAMES.every((name) => {
    if (name === 'secondary_mood_ids') {
      return (
        toSortedText(cleanSecondaryMoods(a.secondary_mood_ids, a.mood_id)) ===
        toSortedText(cleanSecondaryMoods(b.secondary_mood_ids, b.mood_id))
      )
    }
    return toSortedText(a[name]) === toSortedText(b[name])
  })
}

// So bản trên máy này với bài đang có trên Supabase (row).
//   fields    nội dung mới nhất trên máy
//   sent      nội dung của lần gửi chưa rõ kết quả (mất mạng, đóng tab khi đang gửi), có thể trống
//   updatedAt lần cập nhật cuối của bài mà máy này biết
// Kết quả: 'same' giống nhau, 'newer' máy này mới hơn, 'conflict' bài đã bị sửa ở nơi khác.
export function compareWithRow({ fields, sent, updatedAt }, row) {
  const saved = fromRow(row).fields
  if (sameFields(fields, saved)) return 'same'
  if (updatedAt === row.updated_at) return 'newer'
  if (sent && sameFields(sent, saved)) return 'newer'
  return 'conflict'
}
