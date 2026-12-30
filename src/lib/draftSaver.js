// Bộ tự lưu nháp cho chữ thường: câu trả lời, thư và phản hồi thư. Mỗi lần mở một ô viết thì tạo một bộ.
// (Nhật ký có bộ riêng trong entrySaver.js.)
//
// Cách làm việc:
// 1. Mỗi lần gõ, change() cất ngay một bản tạm vào trình duyệt, rồi hẹn 2 giây sau mới lưu lên bảng drafts.
// 2. Mỗi thay đổi làm version tăng 1. Lưu xong thì savedVersion bằng version lúc gửi.
//    Hai số khác nhau nghĩa là còn chữ chưa lưu.
// 3. Bản tạm chỉ bị xóa khi Supabase đã có đúng chữ mới nhất. Còn bản tạm nghĩa là còn chữ chưa lên Supabase.
//
// db và copies được truyền từ ngoài vào để kiểm tra được bằng npm test.
import { canRetry, getDbErrorMessage, isNetworkError } from './dbErrors.js'
import { cleanSecondaryMoods, normalize } from './entryFields.js'

const SAVE_DELAY = 2000
const RETRY_DELAY = 10000

// "fields" là phần người dùng viết. Câu trả lời chỉ dùng content. Thư và phản hồi có thêm mood_id và secondary_mood_ids.
export const EMPTY_DRAFT = { title: '', content: '', open_date: null, mood_id: null, secondary_mood_ids: [] }

export const isBlankDraft = ({ title, content }) => !title.trim() && !content.trim()
const isProtectedRow = (row) => Boolean(row && (row._locked || row._corrupted))
const PROTECTED_ERROR = { code: 'P0001', message: 'Nháp này đang khóa hoặc bị hỏng, không thể thay đổi' }
const sameIds = (a = [], b = []) => a.length === b.length && a.every((item, idx) => item === b[idx])
export const sameDraft = (a, b) =>
  a.title === b.title &&
  a.content === b.content &&
  a.open_date === b.open_date &&
  (a.mood_id ?? null) === (b.mood_id ?? null) &&
  sameIds(cleanSecondaryMoods(a.secondary_mood_ids, a.mood_id), cleanSecondaryMoods(b.secondary_mood_ids, b.mood_id))
const pickFields = ({ title, content, open_date, mood_id, secondary_mood_ids }) => ({
  title,
  content,
  open_date,
  mood_id: mood_id ?? null,
  secondary_mood_ids: cleanSecondaryMoods(secondary_mood_ids, mood_id ?? null),
})
const getLength = ({ title, content }) => title.length + content.length

export function createDraftSaver({ start, db, copies, onState }) {
  const key = crypto.randomUUID() // tên bản tạm. Mỗi cửa sổ một tên, nên hai cửa sổ không xóa nhầm chữ của nhau
  // exists: nháp đã có trên Supabase. sent: chữ của lần gửi chưa rõ kết quả.
  // savedFields: chữ mà Supabase đang có. sealing: đã gửi lệnh niêm phong mà chưa biết kết quả.
  let { id, exists, updatedAt, fields, savedFields, sent, conflictRow, gone, sealing } = start
  fields = pickFields(fields)
  savedFields = pickFields(savedFields)
  sent = sent ? pickFields(sent) : null
  let typed = fields // chữ đang thấy trong ô, có thể trống
  let longest = fields // bản dài nhất kể từ lần lưu gần nhất
  let version = start.unsaved ? 1 : 0
  let savedVersion = 0
  let running = null // lần lưu đang chạy
  let timer = null
  let active = true // false khi đã rời trang
  let closed = false // nháp đã được dùng xong hoặc đã bỏ
  let copyKept = true // bản tạm mới nhất đã cất được

  function keepCopy() {
    copyKept = copies.write({ key, id, exists, updatedAt, sent, fields, savedFields, sealing })
  }

  function change(newFields) {
    if (closed || sealing) return
    typed = { ...typed, ...newFields }
    typed = { ...typed, title: normalize(typed.title), content: normalize(typed.content) }
    if (!isBlankDraft(typed)) {
      fields = typed
      if (getLength(typed) >= getLength(longest)) longest = typed
    } else {
      fields = longest // ô bị xóa trắng: không lưu bản trống, giữ lại bản dài nhất
    }
    version += 1
    clearTimeout(timer)

    if (!sent && !running && !gone && !conflictRow && sameDraft(fields, savedFields)) {
      savedVersion = version // giống hệt bản trên Supabase, không có gì để lưu
      copies.remove(key)
      onState({ kind: 'idle' })
      return
    }
    keepCopy()
    timer = setTimeout(saveNow, SAVE_DELAY)
  }

  // Lưu ngay. Trả về true khi mọi chữ đã ở trên Supabase.
  function saveNow() {
    clearTimeout(timer)
    if (closed) return Promise.resolve(true)
    if (sealing) return Promise.resolve(false)
    if (!running) {
      running = saveUntilDone().finally(() => {
        running = null
      })
    }
    return running
  }

  async function saveUntilDone() {
    while (version !== savedVersion && !closed) {
      const canContinue = await saveOnce()
      if (!canContinue) return false
    }
    return true
  }

  // Trả về false khi phải dừng lại: lỗi hoặc cần người dùng quyết định.
  async function saveOnce() {
    if (gone || conflictRow) {
      keepCopy() // chữ chỉ còn trên máy này, nên cất lại cho chắc
      onState(gone ? { kind: 'gone' } : { kind: 'conflict', mine: fields, saved: pickFields(conflictRow) })
      return false
    }

    onState({ kind: 'saving' })
    try {
      // Lần trước gửi đi mà không biết kết quả thì hỏi lại Supabase trước khi gửi tiếp.
      if (sent && !(await checkOnSupabase())) return true

      const sendingVersion = version
      sent = fields
      keepCopy()
      const row = exists ? await db.update({ id, updatedAt, fields }) : await db.insert({ id, fields })
      if (!row) {
        // Không ghi được dòng nào: nháp đã bị sửa, bị xóa, hoặc máy khác đã tạo nháp trước.
        const canSave = await checkOnSupabase()
        if (canSave && !exists) gone = true // không thêm được mà cũng không thấy nháp nào: thư đã niêm phong
        return true
      }

      savedFields = sent
      longest = fields
      savedVersion = sendingVersion
      acceptRow(row)
      if (version === savedVersion) copies.remove(key)
      else keepCopy()
      onState({ kind: 'saved', at: new Date() })
      return true
    } catch (error) {
      onState({ kind: 'error', message: getDbErrorMessage(error), isNetwork: isNetworkError(error), copyKept })
      if (active && canRetry(error)) timer = setTimeout(saveNow, RETRY_DELAY)
      return false
    }
  }

  function acceptRow(row) {
    id = row.id
    exists = true
    updatedAt = row.updated_at
    sent = null
  }

  // Xem nháp trên Supabase đang thế nào. Trả về true khi lưu tiếp được.
  // Khi trả về false, gone hoặc conflictRow đã được ghi, lượt saveOnce sau sẽ báo ra màn hình.
  async function checkOnSupabase() {
    const row = await db.find()
    if (isProtectedRow(row)) throw PROTECTED_ERROR
    if (!row) {
      gone = exists
      sent = null
      return !gone
    }
    if (compareDraft({ fields, sent, exists, updatedAt }, row) === 'conflict') {
      conflictRow = row
      sent = null
      return false
    }
    acceptRow(row)
    return true
  }

  // Nháp đã được dùng xong hoặc đã bỏ: ngừng tự lưu và xóa bản tạm.
  function close() {
    closed = true
    savedVersion = version
    clearTimeout(timer)
    copies.remove(key)
  }

  return {
    change,
    saveNow,
    close,

    start() {
      active = true
      if (version !== savedVersion || sealing) {
        // Nhận bản tạm của lần mở trước: cất lại dưới tên mới rồi mới xóa bản cũ.
        keepCopy()
        for (const oldKey of start.oldKeys ?? []) copies.remove(oldKey)
      }
      return saveNow()
    },

    // Rời trang: không hẹn giờ nữa, còn chữ chưa lưu thì lưu nốt.
    stop() {
      active = false
      return saveNow()
    },

    // Gọi sau khi câu trả lời hoặc phản hồi đã lưu xong. Xóa nháp không được cũng không sao:
    // nháp đó giống hệt bản đã lưu, lần mở sau sẽ tự dọn.
    async complete() {
      close()
      if (exists && !gone) await db.remove({ id, updatedAt }).catch(() => {})
    },

    // Bỏ nháp theo ý người dùng. Trả về câu báo lỗi, hoặc không trả về gì khi thành công.
    async discard() {
      clearTimeout(timer)
      await running
      clearTimeout(timer)
      try {
        const row = await db.find()
        if (isProtectedRow(row)) return 'Nháp này đang khóa hoặc bị hỏng nên không thể bỏ.'
        if (row && !sameDraft(row, savedFields) && compareDraft({ fields, sent, exists, updatedAt }, row) === 'conflict') {
          conflictRow = row
          version += 1
          saveNow()
          return 'Nháp này vừa được sửa ở nơi khác. Hãy đóng hộp này và chọn bản giữ lại trước.'
        }
        if (row) await db.remove({ id: row.id, updatedAt: row.updated_at })
      } catch (error) {
        return getDbErrorMessage(error)
      }
      close()
    },

    // Chọn bản nào khi nháp đã bị sửa ở nơi khác.
    keepMine() {
      if (isProtectedRow(conflictRow)) return Promise.resolve(false)
      acceptRow(conflictRow)
      savedFields = pickFields(conflictRow)
      conflictRow = null
      version += 1
      return saveNow()
    },
    // Trả về chữ của bản đã lưu để ô viết hiện ra.
    useSaved() {
      acceptRow(conflictRow)
      fields = typed = longest = savedFields = pickFields(conflictRow)
      conflictRow = null
      savedVersion = version
      copies.remove(key)
      onState({ kind: 'idle' })
      return fields
    },

    // Nháp không còn trên Supabase mà vẫn muốn giữ chữ: tạo thành nháp mới.
    saveAsNew() {
      id = crypto.randomUUID()
      exists = false
      updatedAt = null
      savedFields = EMPTY_DRAFT
      sent = null
      gone = false
      version += 1
      return saveNow()
    },

    // Niêm phong thư. Kết quả: 'sealed' xong, 'stopped' chưa gửi (dải thông báo đã nói lý do),
    // 'error' chắc chắn chưa niêm phong, 'unknown' không biết đã niêm phong chưa, phải khóa ô chữ.
    async seal() {
      const wasUnknown = sealing
      if (!wasUnknown && !(await saveNow())) return { kind: 'stopped' }
      try {
        if (wasUnknown) {
          // Niêm phong xong thì database xóa nháp. Vì vậy nháp còn đó nghĩa là chưa niêm phong,
          // và nếu chữ đã khác thì máy khác vừa viết thêm: phải hỏi, không được niêm phong bản cũ.
          const row = await db.find()
          if (isProtectedRow(row)) throw PROTECTED_ERROR
          if (row?.id === id && !sameDraft(row, fields)) {
            sealing = false
            conflictRow = row
            version += 1
            await saveNow()
            return { kind: 'stopped' }
          }
        }
        sealing = true
        keepCopy() // ghi lại trạng thái này, để đóng tab rồi mở lại vẫn biết
        await db.seal({ id, fields })
      } catch (error) {
        const message = getDbErrorMessage(error)
        // Lỗi do dữ liệu sai (ví dụ ngày mở đã qua) chỉ có khi thư chưa niêm phong. Các lỗi khác,
        // nếu trước đó đã có một lần không rõ kết quả, thì vẫn chưa biết được gì.
        if (isNetworkError(error) || (wasUnknown && canRetry(error))) return { kind: 'unknown', message }
        sealing = false
        version += 1 // xem lại nháp trên Supabase còn đúng không
        await saveNow()
        return { kind: 'error', message }
      }
      close()
      return { kind: 'sealed' }
    },

    // Rời trang có mất chữ không?
    isSafeToLeave: () => version === savedVersion || copyKept,
    isActive: () => active,
    hasDraft: () => !closed && (exists || version !== savedVersion),
    getFields: () => fields,
  }
}

// So bản trên máy này với nháp đang có trên Supabase (row): 'same' giống nhau,
// 'newer' máy này mới hơn, 'conflict' nháp đã bị sửa ở nơi khác.
function compareDraft({ fields, sent, exists, updatedAt }, row) {
  if (sameDraft(fields, row)) return 'same'
  if (exists && updatedAt === row.updated_at) return 'newer'
  if (sent && sameDraft(sent, row)) return 'newer'
  return 'conflict'
}

// Chuẩn bị mở một ô viết.
//   base    chữ đã lưu chính thức (câu trả lời hoặc phản hồi đang sửa), chưa có thì là EMPTY_DRAFT
//   row     nháp trên Supabase, có thể trống
//   stored  các bản tạm trên máy này, mới nhất đứng trước
export function startDraft({ base, row, stored }) {
  // Bản tạm giống hệt chữ đã lưu thì không còn gì để giữ. usedKeys là tên các bản tạm bỏ được.
  const isUseless = (copy) => !copy.sealing && (sameDraft(copy.fields, base) || (row && sameDraft(copy.fields, row)))
  const usedKeys = stored.filter(isUseless).map((copy) => copy.key)
  const useful = stored.filter((copy) => !isUseless(copy))
  const copy = useful.find((item) => item.sealing) ?? useful[0]

  if (!copy) {
    const fields = row ? pickFields(row) : base
    const start = { id: row?.id ?? crypto.randomUUID(), exists: Boolean(row), updatedAt: row?.updated_at, fields, savedFields: fields }
    return { start, usedKeys }
  }

  const start = { ...copy, oldKeys: [copy.key], unsaved: !copy.sealing }
  if (copy.sealing) return { start, usedKeys }
  if (!row) return { start: { ...start, gone: copy.exists }, usedKeys }
  if (compareDraft(copy, row) === 'conflict') return { start: { ...start, conflictRow: row }, usedKeys }
  return {
    start: { ...start, id: row.id, exists: true, updatedAt: row.updated_at, sent: null, savedFields: pickFields(row) },
    usedKeys,
  }
}
