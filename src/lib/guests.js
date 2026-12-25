// Khách ghé vườn ở trang chủ: có những khách nào, ai vừa tới, đậu được ở đâu. Xem mục 2.10 của bản thiết kế.
// Chỉ nhận dữ liệu rồi trả kết quả, nên kiểm tra được bằng npm test. Việc bay nằm ở guestFlight.js.
import { getLongestStreak } from './garden.js'

// days là chuỗi dài nhất cần có để khách tới.
const GUESTS = [
  { kind: 'butterfly', days: 3 },
  { kind: 'bee', days: 7 },
  { kind: 'bird', days: 30 },
]

// Tính theo chuỗi dài nhất, nên đứt chuỗi thì khách vẫn ở lại.
export function getGuests(longestStreak) {
  return GUESTS.filter((guest) => longestStreak >= guest.days).map((guest) => guest.kind)
}

// Khách vừa tới nhờ lần lưu này, không có thì trả về null.
//   onTimeDays   mọi ngày đúng ngày, lấy sau khi đã lưu
//   onTimeCount  hôm nay có mấy bài và câu trả lời đúng ngày. Bằng 1 nghĩa là chính lần lưu này
//                làm hôm nay thành đúng ngày, từ 2 trở lên thì trước đó đã đúng ngày rồi.
export function findNewGuest({ onTimeDays, today, onTimeCount }) {
  if (onTimeCount !== 1) return null
  const before = getLongestStreak(onTimeDays.filter((day) => day !== today))
  const after = getLongestStreak(onTimeDays)
  return GUESTS.find((guest) => before < guest.days && after >= guest.days)?.kind ?? null
}

// Khách đậu ở điểm nào của cây, tính từ gốc cây (0, 0) như trong DayPlant.jsx.
// Hoa: mép trên bên phải, không che mặt hoa.
export const PERCHES = {
  flower: { x: 21, y: -81 },
  bud: { x: 7, y: -66 },
  leaf: { x: 14, y: -72 },
  sprout: { x: 16, y: -38 },
}
// Bướm và ong chọn chỗ theo thứ tự này, hết loại trước mới tới loại sau. Chim chỉ đậu trên đất.
const INSECT_ORDER = ['flower', 'bud', 'leaf', 'sprout', 'ground']

// Mọi chỗ đậu trong khu vườn: [{ key, type, x, y }, ...], x và y tính theo khung của khu vườn.
// days do garden.js tạo ra, places do gardenLayout.js tạo ra, cùng thứ tự ngày.
export function getSpots(days, places) {
  const spots = []
  days.forEach(({ day, state }, index) => {
    const place = places[index]
    const perch = PERCHES[state]
    if (perch) spots.push({ key: day, type: state, x: place.x + perch.x * place.scale, y: place.y + perch.y * place.scale })

    // Khoảng trống giữa hai ngày, chỉ ở hai hàng xa để không che cây hàng trước.
    const next = places[index + 1]
    if (next && next.tone === place.tone && place.tone <= 2) {
      spots.push({ key: `sau-${day}`, type: 'ground', x: (place.x + next.x) / 2, y: (place.y + next.y) / 2 })
    }
  })
  return spots
}

// Các chỗ khách này bay tới được. takenKeys là chỗ của mọi khách, kể cả chỗ khách này đang đậu.
// Không còn chỗ nào thì trả về danh sách trống.
export function getFreeSpots(kind, spots, takenKeys) {
  const free = spots.filter((spot) => !takenKeys.includes(spot.key))
  for (const type of kind === 'bird' ? ['ground'] : INSECT_ORDER) {
    const sameType = free.filter((spot) => spot.type === type)
    if (sameType.length > 0) return sameType
  }
  return []
}
