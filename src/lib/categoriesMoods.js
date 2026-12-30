// Các câu lệnh đọc, ghi loại nhật ký và cảm xúc. Trả về câu báo lỗi, hoặc chuỗi trống khi thành công.
import { getDbErrorMessage } from './dbErrors.js'
import { normalize } from './entryFields.js'
import { MAX_ACTIVE_MOODS } from './options.js'
import { run, supabase } from './supabase.js'
import { encryptField, openData } from './vault.js'

export async function getMoods() {
  const { data } = await run(
    supabase.from('moods').select('id, name, flower, color, face, position, is_hidden').order('position').order('id'),
  )
  return data
}

// Bỏ khoảng trắng thừa trong tên.
export function cleanName(name) {
  return normalize(name).trim().replace(/\s+/g, ' ')
}

// category có id thì sửa, chưa có thì thêm. Trả về { error, id }.
// keepName = true: giữ nguyên cột name (dùng khi tên đang khóa bằng chìa cũ và người dùng chỉ đổi màu).
export async function saveCategory({ id, name, color, keepName = false }) {
  if (id && keepName) {
    const { data, error } = await supabase.from('categories').update({ color }).eq('id', id).select('id')
    if (error) return { error: getDbErrorMessage(error) }
    if (data.length === 0) return { error: 'Loại này không còn nữa. Hãy tải lại trang.' }
    return { error: '', id: data[0].id }
  }
  const newName = cleanName(name)
  if (!newName) return { error: 'Hãy nhập tên loại.' }
  if (newName.length > 50) return { error: 'Tên loại tối đa 50 ký tự.' }

  // Lấy danh sách mới nhất để so tên (mở khóa trước khi so), phòng khi vừa thêm loại ở máy khác.
  const { data: rawCategories, error: loadError } = await supabase.from('categories').select('id, name, is_default')
  if (loadError) return { error: getDbErrorMessage(loadError) }
  const categories = await openData(rawCategories)
  const toCompare = (text) => cleanName(text).toLowerCase()
  if (categories.some((item) => item.id !== id && !item._lockedName && toCompare(item.name) === toCompare(newName))) {
    return { error: `Đã có loại “${newName}”. Hãy đặt tên khác.` }
  }

  let encName
  try {
    encName = await encryptField(newName)
  } catch (err) {
    return { error: getDbErrorMessage(err) }
  }
  const row = { name: encName, color }
  const table = supabase.from('categories')
  const { data, error } = await (id ? table.update(row).eq('id', id) : table.insert(row)).select('id')
  if (error) return { error: getDbErrorMessage(error) }
  if (data.length === 0) return { error: 'Loại này không còn nữa. Hãy tải lại trang.' }
  return { error: '', id: data[0].id }
}

// Trigger trong database tự chuyển các bài của loại này về "Cá nhân".
export async function deleteCategory(id) {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  return error ? getDbErrorMessage(error) : ''
}

// keepName = true: giữ nguyên cột name (dùng khi tên đang khóa bằng chìa cũ và người dùng chỉ đổi màu/hoa/mặt).
export async function saveMood({ id, name, flower, color, face, keepName = false }) {
  if (id && keepName) {
    const { error } = await supabase.from('moods').update({ flower, color, face }).eq('id', id)
    return error ? getDbErrorMessage(error) : ''
  }
  const clean = cleanName(name)
  if (!clean) return 'Hãy nhập tên cảm xúc.'
  if (clean.length > 50) return 'Tên cảm xúc tối đa 50 ký tự.'

  let encName
  try {
    encName = await encryptField(clean)
  } catch (err) {
    return getDbErrorMessage(err)
  }
  const row = { name: encName, flower, color, face }

  if (id) {
    const { error } = await supabase.from('moods').update(row).eq('id', id)
    return error ? getDbErrorMessage(error) : ''
  }

  // Cảm xúc mới đứng cuối danh sách (tính cả đã ẩn) và kiểm tra trần 10 cảm xúc đang dùng.
  const { data: allMoods, error: loadError } = await supabase
    .from('moods')
    .select('position, is_hidden')
    .order('position', { ascending: false })
  if (loadError) return getDbErrorMessage(loadError)
  const activeCount = (allMoods ?? []).filter((item) => !item.is_hidden).length
  if (activeCount >= MAX_ACTIVE_MOODS) {
    return `Đã đủ tối đa ${MAX_ACTIVE_MOODS} cảm xúc đang dùng. Hãy ẩn bớt một cảm xúc trước.`
  }
  const position = (allMoods?.[0]?.position ?? 0) + 1
  const { error } = await supabase.from('moods').insert({ ...row, position })
  return error ? getDbErrorMessage(error) : ''
}

// "Xóa" cảm xúc chỉ là ẩn đi, bài cũ vẫn giữ hoa. Database không cho ẩn cảm xúc cuối cùng
// và không cho bật lại quá MAX_ACTIVE_MOODS cảm xúc đang dùng.
// isHidden là false thì dùng lại, cảm xúc trở về đúng chỗ cũ trong danh sách.
export async function setMoodHidden(id, isHidden) {
  if (!isHidden) {
    const { data: allMoods, error: loadError } = await supabase.from('moods').select('id, is_hidden')
    if (loadError) return getDbErrorMessage(loadError)
    const activeCount = (allMoods ?? []).filter((item) => !item.is_hidden && item.id !== id).length
    if (activeCount >= MAX_ACTIVE_MOODS) {
      return `Đã đủ tối đa ${MAX_ACTIVE_MOODS} cảm xúc đang dùng. Hãy ẩn bớt một cảm xúc trước.`
    }
  }
  const { error } = await supabase.from('moods').update({ is_hidden: isHidden }).eq('id', id)
  return error ? getDbErrorMessage(error) : ''
}
