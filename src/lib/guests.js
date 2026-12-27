// Khách ghé vườn ở trang chủ: có những khách nào, chọn khách trên điện thoại, đậu được ở đâu.
// Xem mục 2.10 và 2.14 của bản thiết kế. Việc bay/bò/nhảy nằm ở guestFlight.js.
import { CHARACTER_BY_KIND, CHARACTERS } from './characterList.js'
import { CLUSTER_PLACE } from './garden.js'

// Tính theo chuỗi dài nhất (đã gồm ngày được tưới), nên đứt chuỗi thì khách vẫn ở lại.
export function getGuests(longestStreak) {
  return CHARACTERS.filter((guest) => longestStreak >= guest.days).map((guest) => guest.kind)
}

// Băm đơn giản chuỗi ngày để chọn ổn định trong một ngày, đổi sang ngày khác thì đổi.
function hashDay(text) {
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0
  }
  return hash
}

// Chọn các nhân vật hiển thị trong khu vườn tháng này:
// - Từ 768px (isPhone = false): hiện đủ mọi con đang bật.
// - Điện thoại (isPhone = true): tối đa 3 con = con mới mở nhất + 2 con đổi theo ngày.
export function pickVisibleGuests(rows, { isPhone, today }) {
  const shown = (rows ?? []).filter((row) => row.is_shown !== false)
  if (!isPhone || shown.length <= 3) return shown.map((row) => row.kind)

  const sortedByNewest = [...shown].sort((a, b) => {
    const timeDiff = new Date(b.unlocked_at || 0) - new Date(a.unlocked_at || 0)
    if (timeDiff !== 0) return timeDiff
    return (CHARACTER_BY_KIND[b.kind]?.days ?? 0) - (CHARACTER_BY_KIND[a.kind]?.days ?? 0)
  })
  const newest = sortedByNewest[0]
  const rest = sortedByNewest
    .slice(1)
    .sort((a, b) => (CHARACTER_BY_KIND[a.kind]?.days ?? 0) - (CHARACTER_BY_KIND[b.kind]?.days ?? 0))

  const start = hashDay(today) % rest.length
  const picked = [rest[start], rest[(start + 1) % rest.length]]
  return [newest.kind, ...picked.map((row) => row.kind)]
}

// Khách đậu ở điểm nào của cây, tính từ gốc cây (0, 0) như trong DayPlant.jsx.
// Hoa: mép trên bên phải, không che mặt hoa.
export const PERCHES = {
  flower: { x: 21, y: -81 },
  bud: { x: 7, y: -66 },
  leaf: { x: 14, y: -72 },
  sprout: { x: 16, y: -38 },
}
// Bướm và ong chọn chỗ theo thứ tự này, hết loại trước mới tới loại sau. Chim, ốc sên, thỏ chỉ ở trên đất.
const INSECT_ORDER = ['flower', 'bud', 'leaf', 'sprout', 'ground']
const GROUND_ONLY = new Set(['bird', 'snail', 'rabbit'])

// Tính vị trí đậu trên bông chính khi ngày là khóm 2 hoặc 3 bông (đã đổi chỗ, xoay và cỡ).
function getClusterPerch(state, count) {
  const base = PERCHES[state]
  if (!base) return null
  if (!count || count <= 1) return base
  const [dx, deg, scale] = (CLUSTER_PLACE[Math.min(count, 3)] ?? CLUSTER_PLACE[3])[0]
  const rad = (deg * Math.PI) / 180
  const mx = base.x * scale
  const my = base.y * scale
  return {
    x: dx + mx * Math.cos(rad) - my * Math.sin(rad),
    y: mx * Math.sin(rad) + my * Math.cos(rad),
  }
}

// Mọi chỗ đậu trong khu vườn: [{ key, type, x, y }, ...], x và y tính theo khung của khu vườn.
// days do garden.js tạo ra, places do gardenLayout.js tạo ra, cùng thứ tự ngày.
export function getSpots(days, places) {
  const spots = []
  days.forEach(({ day, state, flowers }, index) => {
    const place = places[index]
    const perch = getClusterPerch(state, flowers?.length ?? 0)
    if (perch) spots.push({ key: day, type: state, x: place.x + perch.x * place.scale, y: place.y + perch.y * place.scale })

    // Khoảng trống giữa hai ngày, chỉ ở hai hàng xa để không che cây hàng trước.
    const next = places[index + 1]
    if (next && next.tone === place.tone && place.tone <= 2) {
      spots.push({ key: `sau-${day}`, type: 'ground', x: (place.x + next.x) / 2, y: (place.y + next.y) / 2 })
    }
  })
  return spots
}

// Các chỗ khách này tới được. takenKeys là chỗ của mọi khách, kể cả chỗ khách này đang đứng.
// Không còn chỗ nào thì trả về danh sách trống.
export function getFreeSpots(kind, spots, takenKeys) {
  const free = spots.filter((spot) => !takenKeys.includes(spot.key))
  for (const type of GROUND_ONLY.has(kind) ? ['ground'] : INSECT_ORDER) {
    const sameType = free.filter((spot) => spot.type === type)
    if (sameType.length > 0) return sameType
  }
  return []
}
