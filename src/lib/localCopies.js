// Bản tạm của các bài chưa lưu xong, cất trong localStorage của trình duyệt.
// Mỗi bài một khóa: nhat-ky-tam:<id người dùng>:<id bài>. Bài chưa có id thì dùng "moi-<mã nháp>".
// localStorage có thể bị chặn hoặc đầy, nên mọi hàm đều có try/catch.

const PREFIX = 'nhat-ky-tam'

function getKey(userId, { id, draftKey }) {
  return `${PREFIX}:${userId}:${id ?? `moi-${draftKey}`}`
}

function readKey(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

// Trả về true khi cất được.
export function writeCopy(userId, copy) {
  try {
    localStorage.setItem(getKey(userId, copy), JSON.stringify({ ...copy, savedAt: new Date().toISOString() }))
    return true
  } catch {
    return false
  }
}

export function removeCopy(userId, copy) {
  try {
    localStorage.removeItem(getKey(userId, copy))
  } catch {
    // Không vào được localStorage thì cũng không có gì để xóa.
  }
}

// Mọi bản tạm của một người, mới nhất đứng trước.
export function listCopies(userId) {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(`${PREFIX}:${userId}:`))
      .map(readKey)
      .filter(Boolean)
      .sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1))
  } catch {
    return []
  }
}

// Bản tạm của một bài đã có trên Supabase. Có khi bài đã tạo xong mà máy chưa kịp biết id,
// lúc đó bản tạm còn mang mã nháp.
export function findCopy(userId, id, draftKey) {
  const copies = listCopies(userId)
  return copies.find((copy) => copy.id === id) ?? copies.find((copy) => !copy.id && copy.draftKey === draftKey)
}

export function removeAllCopies(userId) {
  for (const copy of listCopies(userId)) removeCopy(userId, copy)
}
