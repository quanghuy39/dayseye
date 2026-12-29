// Lưu tạm danh sách nhân vật vừa mở khóa lần đầu trong sessionStorage (theo userId)
// để khi quay về trang chủ — kể cả bấm "Xong" thay vì "Xem khu vườn" — vẫn làm nổi bật đúng một lần.
import { ANIMAL_KINDS } from './gardenInventory.js'

const STORAGE_PREFIX = 'dayseye:new-guests:'

function getStorage(customStorage) {
  if (customStorage) return customStorage
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null
  } catch {
    return null
  }
}

function readList(storage, key) {
  try {
    const raw = storage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((kind) => ANIMAL_KINDS.has(kind)) : []
  } catch {
    return []
  }
}

// Ghi thêm các loại nhân vật vừa mở khóa (lọc hợp lệ, chống trùng).
export function queueNewGuests(userId, kinds, customStorage) {
  if (!userId || !Array.isArray(kinds) || kinds.length === 0) return []
  const storage = getStorage(customStorage)
  if (!storage) return []
  const key = `${STORAGE_PREFIX}${userId}`
  const merged = [...new Set([...readList(storage, key), ...kinds.filter((kind) => ANIMAL_KINDS.has(kind))])]
  if (merged.length === 0) return []
  try {
    storage.setItem(key, JSON.stringify(merged))
  } catch {
    return merged
  }
  return merged
}

// Đọc và xóa luôn hàng đợi để mỗi nhân vật chỉ được chào nổi bật một lần.
export function consumeNewGuests(userId, customStorage) {
  if (!userId) return []
  const storage = getStorage(customStorage)
  if (!storage) return []
  const key = `${STORAGE_PREFIX}${userId}`
  const list = readList(storage, key)
  try {
    storage.removeItem(key)
  } catch {
    // bỏ qua lỗi trình duyệt chặn lưu trữ
  }
  return list
}
