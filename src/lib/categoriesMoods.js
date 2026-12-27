// Các câu lệnh đọc, ghi loại nhật ký và cảm xúc. Trả về câu báo lỗi, hoặc chuỗi trống khi thành công.
import { getDbErrorMessage } from './dbErrors.js'
import { normalize } from './entryFields.js'
import { run, supabase } from './supabase.js'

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
export async function saveCategory({ id, name, color }) {
  const newName = cleanName(name)
  if (!newName) return { error: 'Hãy nhập tên loại.' }

  // Lấy danh sách mới nhất để so tên, phòng khi vừa thêm loại ở máy khác.
  const { data: categories, error: loadError } = await supabase.from('categories').select('id, name')
  if (loadError) return { error: getDbErrorMessage(loadError) }
  const toCompare = (text) => cleanName(text).toLowerCase()
  if (categories.some((item) => item.id !== id && toCompare(item.name) === toCompare(newName))) {
    return { error: `Đã có loại “${newName}”. Hãy đặt tên khác.` }
  }

  const row = { name: newName, color }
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

export async function saveMood({ id, name, flower, color, face }) {
  const row = { name: cleanName(name), flower, color, face }
  if (!row.name) return 'Hãy nhập tên cảm xúc.'

  if (id) {
    const { error } = await supabase.from('moods').update(row).eq('id', id)
    return error ? getDbErrorMessage(error) : ''
  }

  // Cảm xúc mới đứng cuối danh sách, tính cả các cảm xúc đã ẩn.
  const { data: last, error: loadError } = await supabase
    .from('moods')
    .select('position')
    .order('position', { ascending: false })
    .limit(1)
  if (loadError) return getDbErrorMessage(loadError)
  const position = (last[0]?.position ?? 0) + 1
  const { error } = await supabase.from('moods').insert({ ...row, position })
  return error ? getDbErrorMessage(error) : ''
}

// "Xóa" cảm xúc chỉ là ẩn đi, bài cũ vẫn giữ hoa. Database không cho ẩn cảm xúc cuối cùng.
// isHidden là false thì dùng lại, cảm xúc trở về đúng chỗ cũ trong danh sách.
export async function setMoodHidden(id, isHidden) {
  const { error } = await supabase.from('moods').update({ is_hidden: isHidden }).eq('id', id)
  return error ? getDbErrorMessage(error) : ''
}
