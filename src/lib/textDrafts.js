// Các câu lệnh đọc, ghi bảng drafts trên Supabase. Có lỗi thì ném ra (throw) để nơi gọi xử lý.
// slot là ô viết: { kind: 'answer', question_date }, { kind: 'letter' } hoặc { kind: 'reply', letter_id }.
import { listDraftCopies, removeDraftCopy } from './draftCopies.js'
import { sameDraft, startDraft } from './draftSaver.js'
import { sealLetter } from './letters.js'
import { run, supabase } from './supabase.js'
import { encryptField } from './vault.js'

const COLUMNS =
  'id, question_date, letter_id, title, content, open_date, mood_id, secondary_mood_ids, archived_key_id, updated_at'

function isProtectedRow(row) {
  return Boolean(row && (row._locked || row._corrupted || row.archived_key_id))
}

async function toEncryptedRow(slot, fields) {
  const base = slot.kind === 'answer' ? { ...fields, mood_id: null, secondary_mood_ids: [] } : { ...fields }
  if (base.title !== undefined && String(base.title).length > 200) {
    throw { code: 'P0001', message: 'Tiêu đề tối đa 200 ký tự' }
  }
  if (base.title !== undefined) base.title = await encryptField(base.title)
  if (base.content !== undefined) base.content = await encryptField(base.content)
  return base
}

// Các lệnh mà bộ tự lưu (draftSaver.js) cần cho một ô viết.
export function createDraftDb(slot) {
  return {
    async find() {
      // Chỉ đọc nháp thuộc chìa đang dùng (archived_key_id is null) để không đụng nháp khóa bằng chìa cũ.
      const { data } = await run(supabase.from('drafts').select(COLUMNS).match(slot).is('archived_key_id', null))
      return data[0]
    },

    // Không thêm được vì đã có nháp cho ô này (23505) hoặc thư đã niêm phong (P0001) thì trả về undefined,
    // bộ tự lưu sẽ tự xem lại.
    async insert({ id, fields }) {
      const row = await toEncryptedRow(slot, fields)
      try {
        const { data } = await run(
          supabase.from('drafts').insert({ id, ...slot, ...row }).select(COLUMNS),
        )
        return data[0]
      } catch (error) {
        if (error.code === '23505' || error.code === 'P0001') return undefined
        if (error.code === '23503') throw { code: 'P0001', message: 'Thư này đã bị xóa hẳn' }
        throw error
      }
    },

    // Chỉ ghi đè khi updated_at vẫn như lần cuối máy này biết. Khác thì không dòng nào khớp, trả về undefined.
    async update({ id, updatedAt, fields }) {
      const row = await toEncryptedRow(slot, fields)
      const { data } = await run(
        supabase.from('drafts').update(row).eq('id', id).eq('updated_at', updatedAt).select(COLUMNS),
      )
      return data[0]
    },

    async remove({ id, updatedAt }) {
      await run(supabase.from('drafts').delete().eq('id', id).eq('updated_at', updatedAt))
    },

    seal: sealLetter,
  }
}

// Mở một ô viết: ghép nháp trên Supabase với bản tạm trên máy này. Kết quả dùng cho createDraftSaver.
export async function openDraft(userId, slot, base) {
  const db = createDraftDb(slot)
  const stored = listDraftCopies(userId, slot) // đọc trước khi chờ, để không sót chữ vừa lưu xong trong lúc đó
  let row = await db.find()
  // Dòng _locked hoặc _corrupted KHÔNG phải dòng trống: tuyệt đối không tự xóa hay ghi đè.
  if (row && !isProtectedRow(row) && stored.length === 0 && sameDraft(row, base)) {
    // Nháp sót lại giống hệt chữ đã lưu chính thức: xóa đi. Không xóa được cũng không sao.
    await db.remove({ id: row.id, updatedAt: row.updated_at }).catch(() => {})
    row = undefined
  }
  if (isProtectedRow(row)) {
    return {
      id: crypto.randomUUID(),
      exists: false,
      updatedAt: null,
      fields: base,
      savedFields: base,
      lockedRow: row,
    }
  }
  const { start, usedKeys } = startDraft({ base, row, stored })
  for (const key of usedKeys) removeDraftCopy(userId, slot, key)
  return start
}

export async function getAnswerDrafts() {
  const { data } = await run(
    supabase
      .from('drafts')
      .select(COLUMNS)
      .eq('kind', 'answer')
      .is('archived_key_id', null)
      .order('question_date'),
  )
  return (data ?? []).filter((row) => !isProtectedRow(row))
}

export async function hasLetterDraft(userId) {
  if (listDraftCopies(userId, { kind: 'letter' }).length > 0) return true
  const { data } = await run(
    supabase.from('drafts').select('id').eq('kind', 'letter').is('archived_key_id', null),
  )
  return data.length > 0
}
