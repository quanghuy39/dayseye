// Nhớ trạng thái bật/tắt đèn nhà kính trên máy đang dùng theo từng người dùng.
// Trong trang Nhà kính (/nha-kinh) và ngoài Khu vườn lớn (/?xem=vuon) đọc/ghi cùng một chỗ.

function lampKey(userId) {
  return `dayseye:greenhouse-lamp:${userId || 'anon'}`
}

export function getGreenhouseLamp(userId) {
  try {
    const raw = localStorage.getItem(lampKey(userId))
    if (raw === '0') return false
    if (raw === '1') return true
  } catch {
    // Trình duyệt chặn localStorage thì dùng mặc định bật.
  }
  return true
}

export function setGreenhouseLamp(userId, isOn) {
  try {
    localStorage.setItem(lampKey(userId), isOn ? '1' : '0')
  } catch {
    // Bỏ qua lỗi lưu trữ cục bộ.
  }
}
