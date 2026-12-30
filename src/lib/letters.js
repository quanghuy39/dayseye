// Mọi câu lệnh đọc, ghi thư trên Supabase. Có lỗi thì ném ra (throw) để nơi gọi xử lý.
// Thư đã xóa vẫn nằm trong bảng letters thêm 30 ngày và có deleted_at. Vì vậy mọi câu lệnh hiện thư,
// đếm thư đều phải có .is('deleted_at', null).
import { toDay } from './dates.js'
import { isId } from './entries.js'
import { run, supabase } from './supabase.js'
import { encryptField } from './vault.js'

const MOOD_COLUMNS =
  'mood:moods!letters_mood_id_user_id_fkey(id, name, flower, color, face, is_hidden), reply_mood:moods!letters_reply_mood_id_user_id_fkey(id, name, flower, color, face, is_hidden)'
const COLUMNS = `id, title, created_at, open_date, opened_at, reply, replied_at, deleted_at, mood_id, secondary_mood_ids, reply_mood_id, ${MOOD_COLUMNS}`

export async function getLetters() {
  const { data } = await run(
    supabase
      .from('letters')
      .select(`id, title, created_at, open_date, opened_at, replied_at, mood_id, secondary_mood_ids, reply_mood_id, ${MOOD_COLUMNS}`)
      .is('deleted_at', null)
      .order('open_date')
      .order('id'),
  )
  return data
}

// Số thư đang chờ tới ngày mở: chưa xóa, chưa mở, open_date > hôm nay (giờ Hà Nội).
export async function countLetters(today = toDay(new Date())) {
  const { count } = await run(
    supabase
      .from('letters')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null)
      .is('opened_at', null)
      .gt('open_date', today),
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
// Nếu nội dung đang khóa bằng chìa cũ hoặc hỏng, ném lỗi rõ thay vì trả chuỗi rỗng.
export async function getLetterContent(id) {
  const { data } = await run(supabase.from('letter_contents').select('content').eq('letter_id', id))
  if (data.length === 0) throw { code: 'P0001', message: 'Không đọc được nội dung thư này' }
  const row = data[0]
  if (row._locked) throw { code: 'LOCKED_OLD', message: 'Thư này đang khóa bằng chìa cũ' }
  if (row._corrupted) throw { code: 'CORRUPTED', message: 'Không mở khóa được thư này' }
  return row.content
}

// Gọi lại với cùng id thì không tạo thêm thư.
export async function sealLetter({ id, fields }) {
  const cleanTitle = String(fields.title ?? '').trim()
  const cleanContent = String(fields.content ?? '').trim()
  if (!cleanTitle) throw { code: 'P0001', message: 'Hãy nhập tiêu đề thư' }
  if (cleanTitle.length > 200) throw { code: 'P0001', message: 'Tiêu đề thư tối đa 200 ký tự' }
  if (!cleanContent) throw { code: 'P0001', message: 'Hãy viết nội dung thư' }

  const [encTitle, encContent] = await Promise.all([
    encryptField(cleanTitle),
    encryptField(fields.content),
  ])
  await run(
    supabase.rpc('seal_letter', {
      p_id: id,
      p_title: encTitle,
      p_content: encContent,
      p_open_date: fields.open_date,
      p_mood_id: fields.mood_id ?? null,
      p_secondary_mood_ids: fields.secondary_mood_ids ?? [],
    }),
  )
}

export async function openLetter(id) {
  await run(supabase.rpc('open_letter', { p_letter_id: id }))
}

// known là phản hồi (chuỗi hoặc { content, mood_id }) mà máy này đang biết.
// Nếu trên Supabase đã khác (vừa sửa ở máy khác) thì không ghi đè, trả về bản đó để hỏi người dùng.
export async function saveReply(id, reply, known, force, moodId = null) {
  const nextMood = moodId ?? null
  const letter = await getLetter(id)
  if (letter?._locked) {
    throw { code: 'P0001', message: 'Thư hoặc phản hồi này đang khóa bằng chìa cũ, không thể sửa' }
  }
  if (letter?._corrupted) {
    throw { code: 'P0001', message: 'Không mở khóa được thư hoặc phản hồi này, không thể ghi đè' }
  }
  if (!force) {
    const currentText = letter?.reply ?? ''
    const currentMood = letter?.reply_mood_id ?? null
    const knownText = typeof known === 'object' && known !== null ? (known.content ?? '') : (known ?? '')
    const knownMood = typeof known === 'object' && known !== null ? (known.mood_id ?? null) : null
    const matchesKnown = currentText === knownText && currentMood === knownMood
    const matchesMine = currentText === reply && currentMood === nextMood
    if (!matchesKnown && !matchesMine) return { other: currentText, otherMoodId: currentMood }
  }
  if (!String(reply ?? '').trim()) throw { code: 'P0001', message: 'Phản hồi đang trống' }
  const encReply = await encryptField(reply)
  await run(supabase.rpc('save_reply', { p_letter_id: id, p_reply: encReply, p_mood_id: nextMood }))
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
      .select(`id, title, created_at, open_date, opened_at, replied_at, deleted_at, mood_id, secondary_mood_ids, reply_mood_id, ${MOOD_COLUMNS}`)
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false }),
  )
  return data
}
