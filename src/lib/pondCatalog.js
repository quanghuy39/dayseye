// Danh mục 12 món dưới ao và các hàm thuần tính giá bán/giới hạn (mục 2.18).
// Tách khỏi pondItems.js để npm test chạy trực tiếp bằng Node mà không nạp supabase.js.

export const POND_OPEN_DAYS = 30
export const MAX_POND_ANIMALS = 14
export const MAX_POND_DECOR = 12

// Giá và mốc ngày khớp với bảng shop_items trong migration và mục 2.18 của bản thiết kế.
export const POND_GOODS = [
  { kind: 'goldfish', name: 'Cá vàng', role: 'animal', price: 5, minDays: 30, move: 'swim' },
  { kind: 'tadpole', name: 'Nòng nọc', role: 'animal', price: 5, minDays: 40, move: 'swim' },
  { kind: 'duck', name: 'Vịt con', role: 'animal', price: 10, minDays: 50, move: 'float' },
  { kind: 'crab', name: 'Cua nhỏ', role: 'animal', price: 8, minDays: 70, move: 'walk' },
  { kind: 'turtle', name: 'Rùa', role: 'animal', price: 15, minDays: 90, move: 'swim' },
  { kind: 'koi', name: 'Cá chép koi', role: 'animal', price: 20, minDays: 200, move: 'swim' },
  { kind: 'weed', name: 'Rong nước', role: 'decor', price: 3, minDays: 30, move: 'put' },
  { kind: 'pebble', name: 'Sỏi màu', role: 'decor', price: 3, minDays: 30, move: 'put' },
  { kind: 'lily', name: 'Hoa súng', role: 'decor', price: 4, minDays: 30, move: 'top' },
  { kind: 'glow', name: 'Đèn hoa sen', role: 'decor', price: 6, minDays: 30, move: 'put' },
  { kind: 'chest', name: 'Rương nhỏ', role: 'decor', price: 8, minDays: 30, move: 'put' },
  { kind: 'castle', name: 'Lâu đài nhỏ', role: 'decor', price: 10, minDays: 30, move: 'put' },
]

export const POND_GOOD_BY_KIND = Object.fromEntries(POND_GOODS.map((item) => [item.kind, item]))

export function isPondAnimal(kind) {
  return POND_GOOD_BY_KIND[kind]?.role === 'animal'
}

export function halfPrice(price) {
  return Math.floor(price / 2)
}

export function getPondCounts(items, kind) {
  const list = items.filter((item) => item.kind === kind)
  const shown = list.filter((item) => item.is_shown)
  const stored = list.filter((item) => !item.is_shown)
  const hasGift = list.some((item) => item.is_gift)
  const sellable = list.filter((item) => !item.is_gift)
  return { owned: list.length, shown: shown.length, stored: stored.length, hasGift, sellable }
}

// Ưu tiên bán món đang nằm trong kho trước, rồi mới tới món đang ở trong ao. Không bao giờ bán món tặng.
export function pickSellTarget(items, kind) {
  const sellable = items.filter((item) => item.kind === kind && !item.is_gift)
  return sellable.find((item) => !item.is_shown) ?? sellable[0] ?? null
}

export function canShowMore(items, role) {
  const shownCount = items.filter((item) => item.is_shown && POND_GOOD_BY_KIND[item.kind]?.role === role).length
  const limit = role === 'animal' ? MAX_POND_ANIMALS : MAX_POND_DECOR
  return shownCount < limit
}
