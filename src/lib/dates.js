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

// CÁC HÀM VỀ "NGÀY". Database lưu ngày của bài dạng chữ "2026-12-25", gọi là day.
// So sánh hai day bằng < và > được luôn, vì năm đứng trước, rồi đến tháng và ngày.

// Đổi một thời điểm thành day theo giờ Hà Nội. toDay(new Date()) là hôm nay.
export function toDay(date) {
  const { year, month, day } = getHanoiParts(date)
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

// Đổi day thành thời điểm 12 giờ trưa của ngày đó ở Hà Nội, để dùng lại các hàm nhận Date.
export function fromDay(day) {
  return new Date(`${day}T12:00:00+07:00`)
}

// Ngày bài chọn được: đúng dạng, có thật (không phải 31/02), từ năm 1900 đến hôm nay.
export function isAllowedDay(day, today) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day < '1900-01-01' || day > today) return false
  const month = day.slice(0, 7)
  return isMonth(month) && listDays(month).includes(day)
}

// Bài được tính là đúng ngày khi hoàn thành trong chính ngày của bài. Ngược lại là viết bù.
export function isOnTime(publishedAt, day) {
  return toDay(new Date(publishedAt)) === day
}

// "25/12"
export function formatShortDay(day) {
  const [, month, date] = day.split('-')
  return `${Number(date)}/${Number(month)}`
}

// "Hôm nay, 25/12", "24/12" hoặc "24/12/2025" nếu khác năm nay.
export function formatDayLabel(day, today) {
  const short = formatShortDay(day)
  if (day === today) return `Hôm nay, ${short}`
  return day.slice(0, 4) === today.slice(0, 4) ? short : `${short}/${day.slice(0, 4)}`
}

// "T2" đến "T7", Chủ Nhật là "CN".
export function formatWeekday(day) {
  const index = fromDay(day).getUTCDay()
  return index === 0 ? 'CN' : `T${index + 1}`
}

// "08:42" theo giờ Hà Nội.
export function formatTime(date) {
  const { hour, minute } = getHanoiParts(date)
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

// Bài đã xóa còn được giữ mấy ngày nữa. Phần lẻ được tính là một ngày, 0 là sắp bị xóa hẳn.
export function getDaysLeft(deletedAt, now) {
  const KEEP_DAYS = 30 // giống hàm clean_old_data trong database
  const passed = (now - new Date(deletedAt)) / (24 * 60 * 60 * 1000)
  return Math.min(KEEP_DAYS, Math.max(0, Math.ceil(KEEP_DAYS - passed)))
}

// "25 tháng 12"
export function formatDayMonth(day) {
  const [, month, date] = day.split('-')
  return `${Number(date)} tháng ${Number(month)}`
}

// "25/12/2026"
export function formatFullDay(day) {
  const [year, month, date] = day.split('-')
  return `${date}/${month}/${year}`
}

// "Thứ Sáu"
export function formatWeekdayName(day) {
  return WEEKDAYS[fromDay(day).getUTCDay()]
}

// TÍNH TOÁN VỚI NGÀY. Đổi day thành số ngày tính từ 01/01/1970 (theo UTC) rồi cộng trừ như số thường,
// nên không bị ảnh hưởng bởi múi giờ của máy.
const DAY_LENGTH = 24 * 60 * 60 * 1000
const toDayNumber = (day) => Date.parse(`${day}T00:00:00Z`) / DAY_LENGTH

// addDays('2026-12-31', 1) là '2027-01-01'. count âm là lùi lại.
export function addDays(day, count) {
  return new Date((toDayNumber(day) + count) * DAY_LENGTH).toISOString().slice(0, 10)
}

// Từ ngày from đến ngày to là mấy ngày.
export function countDays(from, to) {
  return toDayNumber(to) - toDayNumber(from)
}

// Ngày thứ mấy trong năm (1..366), dùng để xoay vòng số báo trang nhất mỗi ngày.
export function getDayOfYear(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? '')) return 1
  return countDays(`${day.slice(0, 4)}-01-01`, day) + 1
}

// Cộng thêm số tháng. Tháng đến không có ngày đó thì lấy ngày cuối tháng: 31/01 cộng 1 tháng là 28/02.
export function addMonths(day, count) {
  const [year, month, date] = day.split('-').map(Number)
  // Ngày 0 của tháng sau chính là ngày cuối của tháng này.
  const lastDate = new Date(Date.UTC(year, month - 1 + count + 1, 0)).getUTCDate()
  return new Date(Date.UTC(year, month - 1 + count, Math.min(date, lastDate))).toISOString().slice(0, 10)
}

// Ngày mở thư chọn được: đúng dạng và từ ngày mai trở đi.
export function isAllowedOpenDay(day, today) {
  return /^\d{4}-\d{2}-\d{2}$/.test(day ?? '') && day > today
}

// Khoảng ngày chọn được ở lịch: { min, max }.
// Bài nhật ký: từ năm 1900 đến hôm nay. Ngày mở thư: từ ngày mai đến 100 năm nữa.
export function getEntryRange(today) {
  return { min: '1900-01-01', max: today }
}
export function getOpenDayRange(today) {
  return { min: addDays(today, 1), max: addMonths(today, 100 * 12) }
}

// Đưa một ngày về trong khoảng min đến max.
export function clampDay(day, { min, max }) {
  if (day < min) return min
  return day > max ? max : day
}

// CÂU HỎI MỖI NGÀY

// Ngày day dùng câu số mấy, từ 1 đến 365. Giống hàm question_position_on trong database.
export function getQuestionPosition(day, startDay) {
  const passed = countDays(startDay, day)
  // Trước ngày bắt đầu thì phép chia dư ra số âm, nên cộng 365 rồi chia dư lần nữa.
  return (((passed % 365) + 365) % 365) + 1
}

// 4 ngày còn nhận câu trả lời mới: hôm nay và 3 ngày trước, cũ nhất đứng trước.
export function getAnswerDays(today) {
  return [3, 2, 1, 0].map((count) => addDays(today, -count))
}

// CÁC HÀM VỀ THÁNG, dạng "2026-12".

// "Tháng 12, 2026"
export function formatMonth(month) {
  const [year, number] = month.split('-')
  return `Tháng ${Number(number)}, ${year}`
}

export function isMonth(text) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(text)
}

// Tháng liền sau: "2026-12" thành "2027-01".
export function nextMonth(month) {
  const [year, number] = month.split('-').map(Number)
  return number === 12 ? `${String(year + 1).padStart(4, '0')}-01` : `${month.slice(0, 4)}-${String(number + 1).padStart(2, '0')}`
}

// Tháng liền trước: "2027-01" thành "2026-12".
export function previousMonth(month) {
  return addDays(`${month}-01`, -1).slice(0, 7)
}

export function getDaysInMonth(month) {
  return countDays(`${month}-01`, `${nextMonth(month)}-01`)
}

// Mọi ngày trong tháng: ['2026-12-01', '2026-12-02', ...]
export function listDays(month) {
  return Array.from({ length: getDaysInMonth(month) }, (_, index) => addDays(`${month}-01`, index))
}

// Tên các cột của lịch tháng, theo thứ tự.
export const CALENDAR_COLUMNS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

// Ngày 1 nằm ở cột nào của lịch bắt đầu từ thứ Hai: 0 là T2, 6 là CN.
export function getFirstWeekday(month) {
  return (fromDay(`${month}-01`).getUTCDay() + 6) % 7
}

// Danh sách tháng từ ngày cũ nhất đến hôm nay, mới nhất đứng trước.
export function listMonths(oldestDay, today) {
  const months = []
  const last = today.slice(0, 7)
  for (let month = oldestDay.slice(0, 7); month <= last; month = nextMonth(month)) months.unshift(month)
  return months
}

// Ngày nhìn lại (mục 2.23): cùng ngày năm trước và cùng ngày tháng trước.
// Không có ngày đó (như ngày 31 hoặc 29/2 ở năm không nhuận) thì trả về null.
export function getLookbackDays(today) {
  const [year, month, day] = today.split('-').map(Number)
  const dayStr = String(day).padStart(2, '0')
  const monthStr = String(month).padStart(2, '0')

  const yearMonth = `${String(year - 1).padStart(4, '0')}-${monthStr}`
  const yearAgo = day <= getDaysInMonth(yearMonth) ? `${yearMonth}-${dayStr}` : null

  const prevMonth = previousMonth(`${String(year).padStart(4, '0')}-${monthStr}`)
  const monthAgo = day <= getDaysInMonth(prevMonth) ? `${prevMonth}-${dayStr}` : null

  return { yearAgo, monthAgo }
}
