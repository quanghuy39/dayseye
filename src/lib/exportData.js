// Gom dữ liệu của người đang đăng nhập để tải về máy. Phần tạo file nằm ở exportFiles.js.
// Có lỗi ở bất kỳ lần tải nào thì ném ra (throw), nơi gọi không được cho tải file thiếu.
import { getQuestions } from './questions.js'
import { run, supabase } from './supabase.js'

const PAGE_SIZE = 50 // tải từng trang nhỏ, để mạng chậm vẫn xong trong 15 giây mỗi lần

// Các phần cần tải. Mỗi phần là một hàm nhận tên cột rồi trả về câu lệnh, đã lọc sẵn.
const SOURCES = {
  entries: (columns, options) => supabase.from('entries').select(columns, options).is('deleted_at', null),
  answers: (columns, options) => supabase.from('answers').select(columns, options),
  drafts: (columns, options) => supabase.from('drafts').select(columns, options),
  // Thư đã đến ngày mà chưa mở thì database vẫn cho đọc nội dung, nên phải lọc theo opened_at.
  letters: (columns, options) =>
    supabase.from('letters').select(columns, options).is('deleted_at', null).not('opened_at', 'is', null),
  notes: (columns, options) => supabase.from('notes').select(columns, options),
  achievements: (columns, options) => supabase.from('achievements').select(columns, options),
}

const COLUMNS = {
  entries:
    'id, entry_date, title, content, content_text, status, published_at, updated_at, category_id, mood_id, category:categories(name), mood:moods(name)',
  answers: 'id, question_date, content, answered_at, question:questions(position, topic, text, follow_up)',
  drafts: 'id, kind, question_date, letter_id, title, content, open_date, mood_id, updated_at',
  letters:
    'id, title, created_at, open_date, opened_at, reply, replied_at, mood_id, reply_mood_id, mood:moods!letters_mood_id_user_id_fkey(name), reply_mood:moods!letters_reply_mood_id_user_id_fkey(name), content:letter_contents(content)',
  notes: 'id, kind_id, content, created_at, updated_at, kind:note_kinds(name, color)',
  achievements: 'id, title, happened_on, detail, created_at, updated_at',
}

// signal bị hủy (bấm Hủy, đóng hộp) thì dừng. onProgress({ done, total }) để vẽ thanh tiến độ.
export async function gatherData({ signal, onProgress }) {
  const names = Object.keys(SOURCES)
  const counts = await Promise.all(names.map((name) => run(SOURCES[name]('id', { count: 'exact', head: true }))))
  const total = counts.reduce((sum, { count }) => sum + count, 0)
  let done = 0

  // Tải mọi dòng: xếp theo id, mỗi lần lấy tiếp các dòng sau id cuối cùng, tới khi không còn dòng nào.
  // Cách này không sót và không trùng, kể cả khi có bài mới được thêm trong lúc đang tải.
  async function loadAll(getQuery) {
    const rows = []
    while (true) {
      if (signal.aborted) throw new Error('Đã hủy')
      let query = getQuery().order('id').limit(PAGE_SIZE)
      if (rows.length > 0) query = query.gt('id', rows.at(-1).id)
      const { data } = await run(query)
      if (data.length === 0) return rows
      rows.push(...data)
      done += data.length
      if (!signal.aborted) onProgress({ done: Math.min(done, total), total })
    }
  }
  const load = (name) => loadAll(() => SOURCES[name](COLUMNS[name]))

  onProgress({ done, total })
  const allEntries = await load('entries')
  const answers = await load('answers')
  // Tải nháp trước, thư sau: nháp vừa được niêm phong trong lúc này sẽ có id trong danh sách thư chưa mở.
  const allDrafts = await load('drafts')
  const unopened = await loadAll(() =>
    supabase.from('letters').select('id').is('deleted_at', null).is('opened_at', null),
  )
  const letters = (await load('letters')).map((letter) => ({ ...letter, content: readContent(letter.content) }))

  // Bỏ nháp phản hồi của thư đã xóa, và nháp của thư vừa niêm phong.
  const unopenedIds = new Set(unopened.map((letter) => letter.id))
  const letterTitles = new Map(letters.map((letter) => [letter.id, letter.title]))
  const drafts = allDrafts.filter((draft) =>
    draft.kind === 'reply' ? letterTitles.has(draft.letter_id) : !unopenedIds.has(draft.id),
  )
  const questions = await loadQuestions(drafts.filter((draft) => draft.kind === 'answer'))

  const [categories, moods, noteKinds] = await Promise.all([
    run(supabase.from('categories').select('id, name, color, is_default').order('id')),
    run(supabase.from('moods').select('id, name, flower, color, face, position, is_hidden').order('position').order('id')),
    run(supabase.from('note_kinds').select('id, name, color, position').order('position').order('id')),
  ])
  const notes = await load('notes')
  const achievements = await load('achievements')

  // Gặp dòng HỎNG (_corrupted) -> báo lỗi, không cho tải file thiếu.
  const allRows = [
    ...allEntries,
    ...answers,
    ...letters,
    ...drafts,
    ...notes,
    ...achievements,
    ...categories.data,
    ...moods.data,
    ...noteKinds.data,
  ]
  if (allRows.some((row) => row?._corrupted)) {
    throw { code: 'P0001', message: 'Có dữ liệu bị hỏng không mở khóa được. Không thể tạo file đầy đủ' }
  }

  // Bài/thư đang khóa bằng chìa cũ (_locked): bỏ khỏi file nhưng đếm rõ để báo người dùng.
  const doneEntries = allEntries.filter((entry) => entry.status === 'done')
  const draftEntries = allEntries.filter((entry) => entry.status === 'draft')
  const lockedCounts = {
    entries: doneEntries.filter((e) => e._locked).length,
    letters: letters.filter((l) => l._locked).length,
    answers: answers.filter((a) => a._locked).length,
    notes: notes.filter((n) => n._locked).length,
    achievements: achievements.filter((a) => a._locked).length,
  }

  return {
    entries: doneEntries.filter((entry) => !entry._locked),
    entryDrafts: draftEntries.filter((entry) => !entry._locked),
    answers: answers.filter((a) => !a._locked),
    letters: letters.filter((l) => !l._locked),
    textDrafts: drafts
      .filter((d) => !d._locked)
      .map((draft) => ({
        ...draft,
        question: questions[draft.question_date] ?? null,
        letter_title: letterTitles.get(draft.letter_id) ?? null,
      })),
    unopenedCount: unopened.length,
    lockedCounts,
    categories: categories.data,
    moods: moods.data,
    noteKinds: noteKinds.data,
    notes: notes.filter((n) => !n._locked),
    achievements: achievements.filter((a) => !a._locked),
  }
}

// Supabase trả bảng nối về dạng một dòng hoặc danh sách một dòng.
// Thư đã mở mà không đọc được nội dung thì báo lỗi, không được ra file thiếu.
function readContent(joined) {
  const row = Array.isArray(joined) ? joined[0] : joined
  if (!row) throw { code: 'P0001', message: 'Có một lá thư không đọc được nội dung. Hãy thử lại' }
  if (row._corrupted) throw { code: 'P0001', message: 'Có một lá thư bị hỏng không mở khóa được. Không thể tạo file đầy đủ' }
  return row.content
}

// Câu hỏi của các nháp câu trả lời. Mỗi lần hỏi 50 ngày để địa chỉ không quá dài.
async function loadQuestions(drafts) {
  const days = drafts.map((draft) => draft.question_date)
  const questions = {}
  for (let start = 0; start < days.length; start += PAGE_SIZE) {
    Object.assign(questions, await getQuestions(days.slice(start, start + PAGE_SIZE)))
  }
  return questions
}
