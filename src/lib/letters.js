// Mọi câu lệnh đọc, ghi thư trên Supabase. Có lỗi thì ném ra (throw) để nơi gọi xử lý.
// Thư đã xóa vẫn nằm trong bảng letters thêm 30 ngày và có deleted_at. Vì vậy mọi câu lệnh hiện thư,
// đếm thư đều phải có .is('deleted_at', null).
import { isId } from './entries.js'
import { run, supabase } from './supabase.js'

const COLUMNS = 'id, title, created_at, open_date, opened_at, reply, replied_at, deleted_at'

export async function getLetters() {
  const { data } = await run(
    supabase
      .from('letters')
      .select('id, title, created_at, open_date, opened_at, replied_at')
      .is('deleted_at', null)
      .order('open_date')
      .order('id'),
  )
  return data
}

// Số thư chưa xóa: đang niêm phong, đến hạn và đã mở. head: chỉ hỏi số lượng, không tải thư nào về.
export async function countLetters() {
  const { count } = await run(
    supabase.from('letters').select('id', { count: 'exact', head: true }).is('deleted_at', null),
  )
  return count
}

// Các thư đã đến ngày mà chưa mở, ngày mở sớm nhất đứng trước.
export async function getDueLetters(today) {
  const { data } = await run(
    supabase
      .from('letters')
      .select('id, title, created_at')
      .is('deleted_at', null)
      .is('opened_at', null)
      .lte('open_date', today)
      .order('open_date')
      .order('id'),
  )
  return data
}

// Trả về cả thư đã xóa, trang mở thư xem deleted_at để báo.
export async function getLetter(id) {
  if (!isId(id)) return null
  const { data } = await run(supabase.from('letters').select(COLUMNS).eq('id', id))
  return data[0] ?? null
}

// Database chỉ trả nội dung khi thư đã đến ngày và chưa bị xóa.
export async function getLetterContent(id) {
  const { data } = await run(supabase.from('letter_contents').select('content').eq('letter_id', id))
  if (data.length === 0) throw { code: 'P0001', message: 'Không đọc được nội dung thư này' }
  return data[0].content
}

// Gọi lại với cùng id thì không tạo thêm thư.
export async function sealLetter({ id, fields }) {
  await run(
    supabase.rpc('seal_letter', {
      p_id: id,
      p_title: fields.title,
      p_content: fields.content,
      p_open_date: fields.open_date,
    }),
  )
}

export async function openLetter(id) {
  await run(supabase.rpc('open_letter', { p_letter_id: id }))
}

// known là phản hồi mà máy này đang biết. Nếu trên Supabase đã khác (vừa sửa ở máy khác) thì không ghi đè,
// trả về phản hồi đó để hỏi người dùng. force là đã hỏi rồi, cứ ghi đè.
export async function saveReply(id, reply, known, force) {
  if (!force) {
    const letter = await getLetter(id)
    const current = letter?.reply ?? ''
    if (current !== known && current !== reply) return { other: current }
  }
  await run(supabase.rpc('save_reply', { p_letter_id: id, p_reply: reply }))
  return { saved: true }
}

// ĐÃ XÓA GẦN ĐÂY

export async function trashLetter(id) {
  await run(supabase.rpc('trash_letter', { p_id: id }))
}

export async function restoreLetter(id) {
  await run(supabase.rpc('restore_letter', { p_id: id }))
}

export async function purgeLetter(id) {
  await run(supabase.rpc('purge_letter', { p_id: id }))
}

export async function getTrashedLetters() {
  const { data } = await run(
    supabase
      .from('letters')
      .select('id, title, created_at, open_date, opened_at, deleted_at')
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false }),
  )
  return data
}
