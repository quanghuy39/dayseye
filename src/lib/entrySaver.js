// Bộ tự lưu của trang viết. Mỗi lần mở một bài thì tạo một bộ bằng createEntrySaver.
//
// Cách làm việc:
// 1. Mỗi lần gõ, change() cất ngay một bản tạm vào trình duyệt, rồi hẹn 2 giây sau mới lưu lên Supabase.
// 2. Mỗi thay đổi làm version tăng 1. Lưu xong thì savedVersion bằng version lúc gửi.
//    Hai số khác nhau nghĩa là còn chữ chưa lưu.
// 3. Mỗi lúc chỉ có một lần lưu đang chạy (biến running). Gõ thêm trong lúc đó thì lưu tiếp khi xong.
// 4. Bản tạm chỉ bị xóa khi Supabase đã có đúng nội dung mới nhất.
//
// db và copies được truyền từ ngoài vào để kiểm tra được bằng npm test.
import { canRetry, getDbErrorMessage, isNetworkError } from './dbErrors.js'
import { compareWithRow, fromRow, isBlank } from './entryFields.js'

const SAVE_DELAY = 2000
const RETRY_DELAY = 10000

export function createEntrySaver({ start, db, copies, onState, onCreated }) {
  let { id, draftKey, status, updatedAt, publishedAt, fields, sent, conflictRow, gone, inTrash } = start
  // Còn phải cất bản trên Supabase vào "Bản cũ" trước khi ghi đè (người dùng chọn giữ bản trên máy này).
  let keepRow = Boolean(start.keepRow)
  let version = start.unsaved ? 1 : 0
  let savedVersion = 0
  let running = null // lần lưu đang chạy
  let timer = null
  let finishing = false // người dùng vừa bấm "Hoàn thành"
  let active = true // false khi đã rời trang viết
  let copyKept = true // bản tạm mới nhất đã cất được

  function keepCopy() {
    // Bài trống thì không có gì để giữ. Bài đã hoàn thành mà xóa trắng thì giữ bản trên Supabase.
    if (isBlank(fields) && (!id || status === 'done')) copies.remove({ id, draftKey })
    else copyKept = copies.write({ id, draftKey, status, updatedAt, sent, fields, keepRow })
  }

  function change(newFields) {
    fields = { ...fields, ...newFields }
    version += 1
    keepCopy()
    clearTimeout(timer)
    timer = setTimeout(saveNow, SAVE_DELAY)
  }

  // Lưu ngay. Trả về true khi mọi thứ đã lưu xong.
  function saveNow() {
    clearTimeout(timer)
    if (!running) {
      running = saveUntilDone().finally(() => {
        running = null
      })
    }
    return running
  }

  async function saveUntilDone() {
    while (version !== savedVersion) {
      const canContinue = await saveOnce()
      if (!canContinue) return false
    }
    return true
  }

  // Trả về false khi phải dừng lại: lỗi, bài trống hoặc cần người dùng quyết định.
  async function saveOnce() {
    if (gone || conflictRow) {
      finishing = false
      keepCopy() // chữ chỉ còn trên máy này, nên cất lại cho chắc
      onState(gone ? { kind: 'gone', inTrash } : { kind: 'conflict' })
      return false
    }
    if (isBlank(fields) && (status === 'done' || finishing)) {
      finishing = false
      onState({ kind: 'blank' })
      return false
    }
    if (isBlank(fields) && !id) {
      savedVersion = version // bài mới chưa có chữ thì chưa tạo dòng nào
      onState({ kind: 'idle' })
      return true
    }

    onState({ kind: 'saving' })
    try {
      // Lần trước gửi đi mà không biết kết quả thì hỏi lại Supabase trước khi gửi tiếp.
      if (sent && !(await checkOnSupabase())) return true

      const sendingVersion = version
      const sendingStatus = finishing ? 'done' : null
      sent = fields
      keepCopy()
      if (id && keepRow) {
        await db.keepCurrentVersion(id)
        keepRow = false
      }
      const row = id
        ? await db.update({ id, draftKey, updatedAt, fields, status: sendingStatus })
        : await db.insert({ draftKey, fields, status: sendingStatus })

      if (!row) {
        // Không sửa được dòng nào: bài đã bị sửa hoặc bị xóa ở nơi khác.
        sent = null
        await checkOnSupabase()
        return true
      }

      sent = null
      savedVersion = sendingVersion
      if (sendingStatus) finishing = false
      acceptRow(row)
      if (version === savedVersion) copies.remove({ id, draftKey })
      onState({ kind: 'saved', at: new Date() })
      return true
    } catch (error) {
      finishing = false
      onState({ kind: 'error', message: getDbErrorMessage(error), isNetwork: isNetworkError(error), copyKept })
      if (active && canRetry(error)) timer = setTimeout(saveNow, RETRY_DELAY)
      return false
    }
  }

  // Xem bài trên Supabase đang thế nào. Trả về true khi lưu tiếp được.
  // Khi trả về false, gone hoặc conflictRow đã được ghi, lượt saveOnce sau sẽ báo ra màn hình.
  async function checkOnSupabase() {
    const row = id ? await db.get(id) : await db.findByDraftKey(draftKey)
    if (!row) {
      gone = Boolean(id)
      sent = null
      return !gone
    }
    if (row.deleted_at) {
      // Bài đang ở "Đã xóa gần đây": không ghi đè, cũng không tạo bài mới trùng draftKey.
      gone = true
      inTrash = true
      sent = null
      return false
    }
    if (compareWithRow({ fields, sent, updatedAt }, row) === 'conflict') {
      conflictRow = row
      return false
    }
    sent = null
    acceptRow(row)
    return true
  }

  // Ghi nhớ thông tin mới của bài sau khi Supabase trả lời.
  function acceptRow(row) {
    const isNew = !id
    const oldKey = { id, draftKey }
    id = row.id
    status = row.status
    updatedAt = row.updated_at
    publishedAt = row.published_at
    keepCopy()
    if (isNew) {
      copies.remove(oldKey) // xóa sau khi đã cất bản mang id mới
      if (active) onCreated(id)
    }
  }

  return {
    change,
    saveNow,

    start() {
      active = true
      if (version !== savedVersion) saveNow()
    },

    // Rời trang: không hẹn giờ nữa, còn chữ chưa lưu thì lưu nốt.
    stop() {
      active = false
      clearTimeout(timer)
      if (version !== savedVersion) saveNow()
    },

    // Trả về giờ hoàn thành khi thành công, null khi chưa được.
    async finish() {
      finishing = true
      version += 1 // để chắc chắn có một lần gửi mang trạng thái "done"
      const saved = await saveNow()
      return saved && status === 'done' ? publishedAt : null
    },

    // Chọn bản nào khi bài đã bị sửa ở nơi khác.
    keepMine() {
      const row = conflictRow
      conflictRow = null
      sent = null
      keepRow = true
      version += 1
      acceptRow(row)
      return saveNow()
    },
    // Bỏ bản trên máy này. Trả về id để trang viết mở lại bài từ Supabase.
    useSaved() {
      copies.remove({ id, draftKey })
      copies.remove({ id: conflictRow.id, draftKey })
      savedVersion = version
      return conflictRow.id
    },

    // Bài đã bị xóa ở nơi khác mà vẫn muốn giữ chữ: tạo thành bài nháp mới.
    saveAsNew() {
      copies.remove({ id, draftKey })
      id = null
      draftKey = crypto.randomUUID()
      status = 'draft'
      updatedAt = null
      sent = null
      gone = false
      inTrash = false
      version += 1
      return saveNow()
    },

    // Bỏ hẳn phần chữ của bài đã bị xóa ở nơi khác.
    discard() {
      copies.remove({ id, draftKey })
      savedVersion = version
    },

    // Rời trang có mất chữ không?
    isSafeToLeave: () => version === savedVersion || copyKept || (status === 'done' && isBlank(fields)),
    // Bản nháp đã bị xóa trắng thì lúc rời trang được chuyển vào "Đã xóa gần đây".
    getBlankDraftId: () => (id && status === 'draft' && isBlank(fields) ? id : null),
    getInfo: () => ({ id, draftKey, isBlank: isBlank(fields) }),
  }
}

// Ba cách bắt đầu một bộ tự lưu.

export function startNew(fields) {
  return { id: null, draftKey: crypto.randomUUID(), status: 'draft', updatedAt: null, fields }
}

export function startFromRow(row) {
  const { draftKey, fields } = fromRow(row)
  return {
    id: row.id,
    draftKey: draftKey ?? crypto.randomUUID(),
    status: row.status,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
    fields,
  }
}

// row là bài trên Supabase, trống khi bài chưa được tạo hoặc đã bị xóa.
export function startFromCopy(copy, row) {
  // Coi như bản tạm có thể đang được gửi dở, nên lần lưu đầu sẽ hỏi lại Supabase trước.
  const start = { ...copy, sent: copy.sent ?? copy.fields, unsaved: true }
  if (!row) return { ...start, gone: Boolean(copy.id) }
  if (row.deleted_at) return { ...start, gone: true, inTrash: true }

  const result = compareWithRow(copy, row)
  if (result === 'same') return startFromRow(row)
  if (result === 'conflict') return { ...start, conflictRow: row }
  return { ...startFromRow(row), fields: copy.fields, keepRow: copy.keepRow, unsaved: true }
}
