// Bản tạm của câu trả lời, thư và phản hồi chưa lên được Supabase, cất trong localStorage.
// Khóa: nhap-chu:<id người dùng>:<ô viết>:<tên bản tạm>, khác hẳn khóa của nhật ký trong localCopies.js.
// "Ô viết" (slot) là { kind, question_date, letter_id }, ví dụ câu trả lời của ngày 25/12.
// localStorage có thể bị chặn hoặc đầy, nên mọi hàm đều có try/catch.

const PREFIX = 'nhap-chu'

export function getSlotName({ kind, question_date, letter_id }) {
  return [kind, question_date ?? letter_id].filter(Boolean).join('-')
}

function getKey(userId, slot, key) {
  return `${PREFIX}:${userId}:${getSlotName(slot)}:${key}`
}

// Trả về true khi cất được.
export function writeDraftCopy(userId, slot, copy) {
  try {
    const text = JSON.stringify({ ...copy, slot, savedAt: new Date().toISOString() })
    localStorage.setItem(getKey(userId, slot, copy.key), text)
    return true
  } catch {
    return false
  }
}

export function removeDraftCopy(userId, slot, key) {
  try {
    localStorage.removeItem(getKey(userId, slot, key))
  } catch {
    // Không vào được localStorage thì cũng không có gì để xóa.
  }
}

// Mọi bản tạm của một người, mới nhất đứng trước. Có slot thì chỉ lấy của ô viết đó.
export function listDraftCopies(userId, slot) {
  const start = `${PREFIX}:${userId}:${slot ? `${getSlotName(slot)}:` : ''}`
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(start))
      .map((key) => JSON.parse(localStorage.getItem(key)))
      .sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1))
  } catch {
    return []
  }
}

export function removeAllDraftCopies(userId) {
  for (const { slot, key } of listDraftCopies(userId)) removeDraftCopy(userId, slot, key)
}
