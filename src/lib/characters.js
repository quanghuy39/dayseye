// Quản lý nhân vật mở khóa theo mốc chuỗi: danh sách, đọc, mở khóa (chống trùng/StrictMode) và bật tắt.
// Xem mục 2.14 của bản thiết kế.
import { CHARACTER_BY_KIND, CHARACTERS } from './characterList.js'
import { getDbErrorMessage } from './dbErrors.js'
import { supabase } from './supabase.js'

export { CHARACTERS, CHARACTER_BY_KIND }

const COLUMNS = 'id, kind, unlocked_at, is_shown, rare_unlocked_at, uses_rare, spot'

// Lưu promise mở khóa theo cacheKey để khi React StrictMode chạy effect hai lần ở npm run dev
// thì lần thứ hai vẫn nhận lại đúng danh sách nhân vật / màu hiếm vừa được thêm ở lần thứ nhất.
const pendingUnlocks = new Map()
const pendingRareUnlocks = new Map()

// Các nhân vật đủ điều kiện mở khóa theo chuỗi dài nhất.
export function getEligibleKinds(longestStreak) {
  return CHARACTERS.filter((item) => longestStreak >= item.days).map((item) => item.kind)
}

export async function getCharacters() {
  const { data, error } = await supabase.from('characters').select(COLUMNS).order('unlocked_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

// Thêm các dòng chưa có vào bảng characters, bỏ qua nếu trùng, trả về đúng những dòng vừa được thêm mới.
export function unlockCharacters(kinds, cacheKey = null) {
  if (!kinds || kinds.length === 0) return Promise.resolve([])
  const sortedKey = cacheKey ? `${cacheKey}:${[...kinds].sort().join(',')}` : null
  if (sortedKey && pendingUnlocks.has(sortedKey)) return pendingUnlocks.get(sortedKey)

  const request = (async () => {
    const { data, error } = await supabase
      .from('characters')
      .upsert(
        kinds.map((kind) => ({ kind })),
        { onConflict: 'user_id,kind', ignoreDuplicates: true },
      )
      .select(COLUMNS)
    if (error) {
      if (sortedKey) pendingUnlocks.delete(sortedKey)
      throw error
    }
    return data ?? []
  })()

  if (sortedKey) pendingUnlocks.set(sortedKey, request)
  return request
}

// Bật hoặc tắt một nhân vật/cảnh vật đã mở khóa. Trả về { data, errorMessage }.
export async function setCharacterShown(kind, isShown) {
  const { data, error } = await supabase
    .from('characters')
    .update({ is_shown: isShown })
    .eq('kind', kind)
    .select(COLUMNS)
    .single()
  if (error) return { data: null, errorMessage: getDbErrorMessage(error) }
  return { data, errorMessage: '' }
}

// Đọc các con vật khu vườn đã mua thêm từ bảng garden_items.
export async function getPurchasedGardenAnimals() {
  const kinds = CHARACTERS.map((c) => c.kind)
  const { data, error } = await supabase
    .from('garden_items')
    .select('id, kind, is_gift, is_shown, created_at')
    .in('kind', kinds)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

// Cất hoặc thả một con vật đã mua thêm.
export async function setPurchasedAnimalShown(id, isShown) {
  const { data, error } = await supabase.rpc('update_item', {
    p_id: id,
    p_is_shown: isShown,
    p_x: null,
  })
  if (error) return { data: null, errorMessage: getDbErrorMessage(error) }
  return { data, errorMessage: '' }
}

// Đổi màu thường / màu hiếm cho một loài đã mở màu hiếm.
export async function setCharacterUsesRare(kind, usesRare) {
  const { data, error } = await supabase
    .from('characters')
    .update({ uses_rare: usesRare })
    .eq('kind', kind)
    .select(COLUMNS)
    .single()
  if (error) return { data: null, errorMessage: getDbErrorMessage(error) }
  return { data, errorMessage: '' }
}

// Lưu vị trí cảnh vật (characters.spot, quy tắc 26). Truyền null để đưa về chỗ mặc định.
export async function updateCharacterSpot(kind, spot) {
  const { data, error } = await supabase
    .from('characters')
    .update({ spot })
    .eq('kind', kind)
    .select(COLUMNS)
    .single()
  if (error) return { data: null, errorMessage: getDbErrorMessage(error) }
  return { data, errorMessage: '' }
}

// Đưa mọi cảnh vật của người dùng về vị trí mặc định (spot = null).
export async function resetAllScenerySpots(kinds) {
  if (!kinds || kinds.length === 0) return { data: [], errorMessage: '' }
  const { data, error } = await supabase
    .from('characters')
    .update({ spot: null })
    .in('kind', kinds)
    .select(COLUMNS)
  if (error) return { data: null, errorMessage: getDbErrorMessage(error) }
  return { data: data ?? [], errorMessage: '' }
}

// Gọi RPC unlock_rare để mở khóa màu hiếm cho các loài đã đủ chuỗi.
export function unlockRareColors(kinds, cacheKey = null) {
  if (!kinds || kinds.length === 0) return Promise.resolve([])
  const sortedKey = cacheKey ? `${cacheKey}:${[...kinds].sort().join(',')}` : null
  if (sortedKey && pendingRareUnlocks.has(sortedKey)) return pendingRareUnlocks.get(sortedKey)

  const request = (async () => {
    const { data, error } = await supabase.rpc('unlock_rare', { p_kinds: kinds })
    if (error) {
      if (sortedKey) pendingRareUnlocks.delete(sortedKey)
      throw error
    }
    return Array.isArray(data) ? data : []
  })()

  if (sortedKey) pendingRareUnlocks.set(sortedKey, request)
  return request
}
