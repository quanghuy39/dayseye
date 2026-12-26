// Quản lý nhân vật mở khóa theo mốc chuỗi: danh sách, đọc, mở khóa (chống trùng/StrictMode) và bật tắt.
// Xem mục 2.14 của bản thiết kế.
import { CHARACTER_BY_KIND, CHARACTERS } from './characterList.js'
import { getDbErrorMessage } from './dbErrors.js'
import { supabase } from './supabase.js'

export { CHARACTERS, CHARACTER_BY_KIND }

const COLUMNS = 'id, kind, unlocked_at, is_shown'

// Lưu promise mở khóa theo cacheKey để khi React StrictMode chạy effect hai lần ở npm run dev
// thì lần thứ hai vẫn nhận lại đúng danh sách nhân vật vừa được thêm ở lần thứ nhất.
const pendingUnlocks = new Map()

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

// Bật hoặc tắt một nhân vật đã mở khóa. Trả về { data, errorMessage }.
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
