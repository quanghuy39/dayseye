// Lưu tạm dữ liệu trang chủ trong bộ nhớ (RAM) theo từng người dùng.
// Giúp quay lại trang chủ hiện ngay dữ liệu lần trước, không bị chớp đồi trống hay "Đang tải…".
// Không ghi vào localStorage hay sessionStorage để tránh lưu nội dung nhật ký trên trình duyệt.

let ownerId = null
const store = new Map()

export function readCache(userId, key) {
  if (!userId || userId !== ownerId) return null
  return store.has(key) ? store.get(key) : null
}

export function writeCache(userId, key, value) {
  if (!userId) return
  if (ownerId !== userId) {
    store.clear()
    ownerId = userId
  }
  store.set(key, value)
}

export function clearCache() {
  ownerId = null
  store.clear()
}
