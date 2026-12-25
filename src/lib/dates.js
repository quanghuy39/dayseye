// Mọi phép tính ngày giờ của web, luôn theo giờ Hà Nội, không theo giờ của máy.
// Các hàm nhận thời điểm (Date) làm tham số để kiểm tra được bằng test.

const TIME_ZONE = 'Asia/Ho_Chi_Minh'

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']

const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hourCycle: 'h23', // giờ chạy từ 0 đến 23, nửa đêm là 0 chứ không phải 24
})

// Tách một thời điểm thành { year, month, day, hour, minute, second } theo giờ Hà Nội.
export function getHanoiParts(date) {
  const parts = {}
  for (const { type, value } of formatter.formatToParts(date)) {
    if (type !== 'literal') parts[type] = Number(value)
  }
  return parts
}

// Đổi giờ:phút thành số phút tính từ 00:00, để so sánh cho dễ.
function toMinutes(hour, minute) {
  return hour * 60 + minute
}

// Tên cảnh nền: 'sang', 'trua', 'hoang-hon' hoặc 'toi'.
export function getScene(date) {
  const { hour, minute } = getHanoiParts(date)
  const now = toMinutes(hour, minute)

  if (now >= toMinutes(5, 0) && now < toMinutes(11, 0)) return 'sang'
  if (now >= toMinutes(11, 0) && now < toMinutes(16, 0)) return 'trua'
  if (now >= toMinutes(16, 0) && now < toMinutes(18, 30)) return 'hoang-hon'
  return 'toi'
}

// Lời chào. Cảnh trưa kéo dài đến 15:59 nhưng từ 13:00 đã chào buổi chiều.
export function getGreeting(date) {
  const scene = getScene(date)
  const { hour } = getHanoiParts(date)

  if (scene === 'sang') return 'Chào buổi sáng'
  if (scene === 'toi') return 'Chào buổi tối'
  if (hour < 13) return 'Chào buổi trưa'
  return 'Chào buổi chiều'
}

// Viết ngày dạng "Thứ Sáu, 25 tháng 12, 2026".
export function formatLongDate(date) {
  const { year, month, day } = getHanoiParts(date)
  // Dùng UTC để tìm thứ trong tuần, tránh bị lệch theo múi giờ của máy.
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  return `${WEEKDAYS[weekday]}, ${day} tháng ${month}, ${year}`
}

// TÍNH NĂNG THỬ, xóa ở giai đoạn 7.
// Địa chỉ có ?gio=18:29 thì trả về số mili giây cần cộng vào giờ thật để thành 18:29.
// Không có tham số hoặc giá trị sai thì trả về 0.
export function getTestOffset(search, date) {
  const value = new URLSearchParams(search).get('gio') ?? ''
  const match = value.match(/^([01]?\d|2[0-3]):([0-5]\d)$/)
  if (!match) return 0

  const { hour, minute, second } = getHanoiParts(date)
  const wanted = toMinutes(Number(match[1]), Number(match[2])) * 60
  const current = toMinutes(hour, minute) * 60 + second
  return (wanted - current) * 1000
}
