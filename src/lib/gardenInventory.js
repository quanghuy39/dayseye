// Hàm thuần quản lý kho, cửa hàng và chọn con vật hiển thị cho khu vườn (mục 2.19).
// Không gọi Supabase để kiểm tra được bằng npm test.
import { CHARACTER_BY_KIND, CHARACTERS } from './characterList.js'

export const MAX_PER_ANIMAL_KIND = 3
export const MAX_SHOWN_GARDEN_ANIMALS = 8
export const MAX_PHONE_HOME_ANIMALS = 3

// Bảng giá 5 loài vật trong cửa hàng (khớp với bảng shop_items ở database).
export const ANIMAL_SHOP = [
  { kind: 'butterfly', price: 20, days: 3, label: 'Bướm', storyName: 'chú bướm' },
  { kind: 'bee', price: 30, days: 7, label: 'Ong', storyName: 'chú ong' },
  { kind: 'snail', price: 40, days: 14, label: 'Ốc sên', storyName: 'bạn ốc sên' },
  { kind: 'bird', price: 60, days: 30, label: 'Chim nhỏ', storyName: 'chú chim nhỏ' },
  { kind: 'rabbit', price: 90, days: 60, label: 'Thỏ', storyName: 'bạn thỏ' },
]

export const ANIMAL_SHOP_BY_KIND = Object.fromEntries(ANIMAL_SHOP.map((item) => [item.kind, item]))
export const ANIMAL_KINDS = new Set(CHARACTERS.map((c) => c.kind))

export function halfPrice(price) {
  return Math.floor(price / 2)
}

function hashDay(text) {
  let hash = 0
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0
  }
  return hash
}

// Gộp con được tặng (từ bảng characters) và con mua thêm (từ bảng garden_items)
// thành một danh sách từng con riêng biệt, mỗi con có instanceId duy nhất.
export function buildGardenAnimals(characterRows = [], purchasedRows = []) {
  const gifts = (characterRows ?? [])
    .filter((row) => ANIMAL_KINDS.has(row.kind))
    .map((row) => ({
      instanceId: `char:${row.id}`,
      source: 'character',
      id: row.id,
      kind: row.kind,
      isGift: true,
      isShown: row.is_shown !== false,
      usesRare: Boolean(row.uses_rare && row.rare_unlocked_at),
      rareUnlockedAt: row.rare_unlocked_at ?? null,
      createdAt: row.unlocked_at ?? '',
    }))

  const bought = (purchasedRows ?? [])
    .filter((row) => ANIMAL_KINDS.has(row.kind))
    .map((row) => {
      const charRow = (characterRows ?? []).find((c) => c.kind === row.kind)
      return {
        instanceId: `item:${row.id}`,
        source: 'garden_item',
        id: row.id,
        kind: row.kind,
        isGift: false,
        isShown: row.is_shown !== false,
        usesRare: Boolean(charRow?.uses_rare && charRow?.rare_unlocked_at),
        rareUnlockedAt: charRow?.rare_unlocked_at ?? null,
        createdAt: row.created_at ?? '',
      }
    })

  return [...gifts, ...bought]
}

// Chọn tối đa 8 con đang bật cho Khu vườn lớn (và desktop ở trang chủ).
// Vượt 8 con thì lấy mỗi loài 1 con trước, rồi mới điền đủ 8.
export function pickShownGardenAnimals(instances = [], max = MAX_SHOWN_GARDEN_ANIMALS) {
  const shown = instances.filter((item) => item.isShown)
  if (shown.length <= max) return shown

  const firstPerKind = []
  const rest = []
  const seenKinds = new Set()
  for (const item of shown) {
    if (!seenKinds.has(item.kind)) {
      seenKinds.add(item.kind)
      firstPerKind.push(item)
    } else {
      rest.push(item)
    }
  }
  return [...firstPerKind, ...rest].slice(0, max)
}

// Chọn tối đa 3 con trên điện thoại ở khu vườn tháng này:
// ưu tiên mỗi loài 1 con trước, con mới nhất luôn có mặt, còn lại đổi theo today.
export function pickPhoneHomeAnimals(instances = [], today = '') {
  const shown = instances.filter((item) => item.isShown)
  if (shown.length <= MAX_PHONE_HOME_ANIMALS) return shown

  const sortedByNewest = [...shown].sort((a, b) => {
    const timeDiff = new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    if (timeDiff !== 0) return timeDiff
    return (CHARACTER_BY_KIND[b.kind]?.days ?? 0) - (CHARACTER_BY_KIND[a.kind]?.days ?? 0)
  })
  const newest = sortedByNewest[0]

  // Tách danh sách còn lại thành 2 nhóm: loài chưa có (ưu tiên) và loài trùng.
  const otherFirstPerKind = []
  const otherDup = []
  const seenKinds = new Set([newest.kind])
  for (const item of sortedByNewest.slice(1)) {
    if (!seenKinds.has(item.kind)) {
      seenKinds.add(item.kind)
      otherFirstPerKind.push(item)
    } else {
      otherDup.push(item)
    }
  }

  const pickFrom = (pool, count) => {
    if (pool.length <= count) return pool
    const sorted = [...pool].sort((a, b) => {
      const d = (CHARACTER_BY_KIND[a.kind]?.days ?? 0) - (CHARACTER_BY_KIND[b.kind]?.days ?? 0)
      return d !== 0 ? d : a.instanceId.localeCompare(b.instanceId)
    })
    const start = hashDay(today) % sorted.length
    const picked = []
    for (let i = 0; i < count; i++) picked.push(sorted[(start + i) % sorted.length])
    return picked
  }

  const needed = MAX_PHONE_HOME_ANIMALS - 1
  if (otherFirstPerKind.length >= needed) {
    return [newest, ...pickFrom(otherFirstPerKind, needed)]
  }
  return [newest, ...otherFirstPerKind, ...pickFrom(otherDup, needed - otherFirstPerKind.length)]
}

// Đếm số con đang có, đang hiện, đang cất và có thể bán của một loài.
export function getAnimalCounts(instances = [], kind) {
  const same = instances.filter((item) => item.kind === kind)
  const shown = same.filter((item) => item.isShown)
  const sellable = same.filter((item) => !item.isGift)
  return {
    owned: same.length,
    shown: shown.length,
    stored: same.length - shown.length,
    sellable,
    canBuyMore: same.length > 0 && same.length < MAX_PER_ANIMAL_KIND,
  }
}

// Bấm − thì cất con mua thêm trước, hết mới cất con được tặng.
export function pickHideTarget(instances = [], kind) {
  const shown = instances.filter((item) => item.kind === kind && item.isShown)
  if (shown.length === 0) return null
  const bought = shown.filter((item) => !item.isGift)
  if (bought.length > 0) return bought[bought.length - 1]
  return shown[0]
}

// Bấm + thì thả con được tặng trước, rồi tới con mua thêm.
export function pickShowTarget(instances = [], kind) {
  const stored = instances.filter((item) => item.kind === kind && !item.isShown)
  if (stored.length === 0) return null
  const gift = stored.find((item) => item.isGift)
  return gift ?? stored[0]
}

// Bán thì ưu tiên con mua thêm đang trong kho, hết mới tới con đang hiện; không bán con tặng.
export function pickSellAnimalTarget(instances = [], kind) {
  const sellable = instances.filter((item) => item.kind === kind && !item.isGift)
  if (sellable.length === 0) return null
  const stored = sellable.filter((item) => !item.isShown)
  if (stored.length > 0) return stored[stored.length - 1]
  return sellable[sellable.length - 1]
}
