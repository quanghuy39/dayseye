// Nháp câu trả lời đã quá hạn 3 ngày: gộp nháp trên Supabase với bản tạm trên máy này,
// và chuyển một nháp thành bài nhật ký.
import { listDraftCopies, removeDraftCopy } from './draftCopies.js'
import { createDraftDb } from './textDrafts.js'
import { entryDb } from './entries.js'
import { normalize } from './entryFields.js'
import { run, supabase } from './supabase.js'

// Mỗi nháp có dạng { key, id, day, text, rowText, copyKeys }, rowText là chữ của nháp trên Supabase. rows là các nháp câu trả lời trên Supabase.
// Bản tạm mới hơn nháp trên Supabase thì thay chỗ nháp đó. Bản tạm khác hẳn thì đứng riêng, để không mất chữ nào.
export function mergeAnswerDrafts(rows, userId) {
  const items = rows
    .filter((row) => !row._locked && !row._corrupted)
    .map((row) => ({
      key: row.id,
      id: row.id,
      day: row.question_date,
      text: row.content,
      rowText: row.content,
      updatedAt: row.updated_at,
      copyKeys: [],
    }))
  for (const { slot, key, id, updatedAt, sent, fields } of listDraftCopies(userId)) {
    if (slot.kind !== 'answer') continue
    const item = items.find(
      (row) => row.day === slot.question_date && row.updatedAt &&
        (row.text === fields.content || row.updatedAt === updatedAt || row.text === sent?.content),
    )
    if (!item) items.push({ key, id, day: slot.question_date, text: fields.content, copyKeys: [key] })
    // Xóa updatedAt để mỗi nháp chỉ bị thay một lần.
    else if (item.text !== fields.content) Object.assign(item, { key, text: fields.content, copyKeys: [key], updatedAt: null })
    else item.copyKeys.push(key)
  }
  return items.sort((a, b) => (a.day < b.day ? 1 : -1))
}

// Nháp trên Supabase, phải còn đúng như lúc hiện ra. Nếu không thì sẽ xóa mất chữ người dùng chưa thấy.
async function findUnchanged({ id, day, rowText }) {
  const row = await createDraftDb({ kind: 'answer', question_date: day }).find()
  if (row?._locked || row?._corrupted) {
    throw { code: 'P0001', message: 'Nháp này đang khóa hoặc bị hỏng, không thể thay đổi' }
  }
  if (row?.id !== id) return undefined
  if (row.content !== rowText) throw { code: 'P0001', message: 'Nháp này vừa được sửa ở nơi khác, hãy tải lại trang' }
  return row
}

// Xóa một nháp ở cả Supabase và máy này.
export async function removeAnswerDraft(userId, item) {
  const slot = { kind: 'answer', question_date: item.day }
  const row = await findUnchanged(item)
  if (row) await createDraftDb(slot).remove({ id: row.id, updatedAt: row.updated_at })
  for (const key of item.copyKeys) removeDraftCopy(userId, slot, key)
}

// Chữ thường thành nội dung của ô soạn thảo TipTap, mỗi dòng là một đoạn.
export function textToContent(text) {
  const paragraphs = text.split('\n').map((line) => ({
    type: 'paragraph',
    ...(line && { content: [{ type: 'text', text: line }] }),
  }))
  return { type: 'doc', content: paragraphs }
}

// Tạo bài nháp có ngày là ngày của câu hỏi, xong mới xóa nháp cũ. Trả về id của bài.
// draftKey là id của nháp và database không cho hai bài cùng draftKey, nên bấm hai lần
// hoặc mất mạng giữa chừng vẫn chỉ có một bài.
export async function convertToEntry(userId, item, question) {
  await findUnchanged(item)
  const { data } = await run(supabase.from('categories').select('id').eq('is_default', true))
  const text = normalize(item.text)
  const fields = {
    title: Array.from(normalize(question.text)).slice(0, 200).join(''),
    content: textToContent(text),
    content_text: text,
    entry_date: item.day,
    category_id: data[0].id,
    mood_id: null,
  }
  const create = async (draftKey) => (await entryDb.insert({ draftKey, fields })) ?? entryDb.findByDraftKey(draftKey)

  let row = await create(item.id)
  // Nháp này đã được chuyển ở máy khác, nhưng bản tạm trên máy này có chữ khác: tạo thêm bài để không mất chữ.
  if (row.content_text !== text && item.key !== item.id) row = await create(item.key)
  await removeAnswerDraft(userId, item)
  return row.id
}
