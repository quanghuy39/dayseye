// Mọi câu lệnh đọc câu hỏi, đọc và ghi câu trả lời trên Supabase. Có lỗi thì ném ra (throw).
// Số câu và giờ trả lời do database ghi, web chỉ gửi ngày và nội dung.
import { getQuestionPosition, nextMonth } from './dates.js'
import { run, supabase } from './supabase.js'
import { encryptField } from './vault.js'

export const ANSWER_PAGE_SIZE = 20

let startDay = null // ngày bắt đầu không đổi, nên chỉ hỏi database một lần

// Câu hỏi của các ngày trong days. Trả về { '2026-12-25': { topic, text, follow_up }, ... }
export async function getQuestions(days) {
  if (days.length === 0) return {}
  if (!startDay) startDay = (await run(supabase.rpc('get_question_start_date'))).data
  const positions = days.map((day) => getQuestionPosition(day, startDay))
  const { data } = await run(
    supabase.from('questions').select('position, topic, text, follow_up').in('position', positions),
  )
  return Object.fromEntries(
    days.map((day, index) => [day, data.find((question) => question.position === positions[index])]),
  )
}

// Câu trả lời kèm trạng thái của các ngày trong days:
// { '2026-12-25': { content, locked, corrupted }, ... }. Ngày chưa trả lời thì không có.
export async function getAnswerRecords(days) {
  if (days.length === 0) return {}
  const { data } = await run(supabase.from('answers').select('question_date, content').in('question_date', days))
  return Object.fromEntries(
    data.map((answer) => [
      answer.question_date,
      {
        content: answer.content,
        locked: Boolean(answer._locked),
        corrupted: Boolean(answer._corrupted),
      },
    ]),
  )
}

// Câu trả lời của các ngày trong days. Trả về { '2026-12-25': 'nội dung', ... }, ngày chưa trả lời thì không có.
// Dòng bị khóa/hỏng vẫn giữ khóa trong object (nhưng nơi ghi phải kiểm tra getAnswerRecords).
export async function getAnswers(days) {
  const records = await getAnswerRecords(days)
  return Object.fromEntries(Object.entries(records).map(([d, rec]) => [d, rec.content]))
}

// Các ngày đã trả lời trong một tháng, cho khu vườn và Lịch viết.
export async function getMonthAnswers(month) {
  const { data } = await run(
    supabase
      .from('answers')
      .select('question_date, answered_at')
      .gte('question_date', `${month}-01`)
      .lt('question_date', `${nextMonth(month)}-01`),
  )
  return data
}

// Mọi câu đã trả lời, mới nhất đứng trước. from là số câu đã tải, count là số câu cần thêm.
export async function listAnswers(from, count) {
  const { data, count: total } = await run(
    supabase
      .from('answers')
      .select('id, question_date, content, question:questions(topic, text)', { count: 'exact' })
      .order('question_date', { ascending: false })
      .range(from, from + count - 1),
  )
  return { answers: data, total }
}

// known là câu trả lời mà máy này đang biết, chưa trả lời thì là ''. Nếu trên Supabase đã khác
// (vừa trả lời hoặc sửa ở máy khác) thì không ghi đè, trả về bản đó để hỏi người dùng.
// force là đã hỏi rồi, cứ ghi đè. isNew: đây là lần trả lời đầu tiên của ngày đó, answeredAt là giờ database ghi.
export async function saveAnswer(day, content, known, force) {
  if (!String(content ?? '').trim()) throw { code: 'P0001', message: 'Câu trả lời đang trống' }
  const record = (await getAnswerRecords([day]))[day]
  if (record?.locked) {
    throw { code: 'P0001', message: 'Câu trả lời này đang khóa bằng chìa cũ, không thể sửa' }
  }
  if (record?.corrupted) {
    throw { code: 'P0001', message: 'Không mở khóa được câu trả lời này, không thể ghi đè' }
  }
  const current = record?.content
  if (current === undefined) {
    try {
      const encContent = await encryptField(content)
      const { data } = await run(
        supabase.from('answers').insert({ question_date: day, content: encContent }).select('answered_at'),
      )
      return { saved: true, isNew: true, answeredAt: data[0].answered_at }
    } catch (error) {
      if (error.code !== '23505') throw error
      return saveAnswer(day, content, known, force) // máy khác vừa trả lời đúng lúc này, xem lại từ đầu
    }
  }
  if (current !== known && current !== content && !force) return { other: current }
  if (current !== content) {
    const encContent = await encryptField(content)
    await run(supabase.from('answers').update({ content: encContent }).eq('question_date', day))
  }
  return { saved: true, isNew: false }
}

// Ngày này đã có bài nhật ký hoàn thành chưa? Có rồi thì trả lời câu hỏi không mọc thêm cây lá.
export async function hasDoneEntry(day) {
  const { count } = await run(
    supabase
      .from('entries')
      .select('id', { count: 'exact', head: true })
      .eq('entry_date', day)
      .eq('status', 'done')
      .is('deleted_at', null),
  )
  return count > 0
}
