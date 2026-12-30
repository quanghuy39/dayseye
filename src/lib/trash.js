// "Đã xóa gần đây": chuyển bài vào, khôi phục, xóa hẳn. Database tự xóa hẳn sau 30 ngày.
import { getDbErrorMessage } from './dbErrors.js'
import { entryDb, trashEntry } from './entries.js'
import { compareWithRow, isBlank } from './entryFields.js'
import { listCopies, removeCopy } from './localCopies.js'

// Chuyển một bài vào "Đã xóa gần đây" và dọn bản tạm của bài trên máy này.
// Trả về câu báo lỗi, hoặc không trả về gì khi thành công.
export async function moveToTrash(userId, { id, draftKey }) {
  try {
    // Bản tạm có khi chưa biết id: xem bài đã kịp được tạo trên Supabase chưa.
    const row = id ? await entryDb.get(id) : await entryDb.findByDraftKey(draftKey)
    const entryId = row?.id ?? id
    const copy = listCopies(userId).find(
      (item) => (item.id && item.id === entryId) || (draftKey && item.draftKey === draftKey),
    )

    // Bản tạm có chữ chưa lưu thì đưa lên Supabase trước, để khôi phục lại có đủ chữ.
    // Tuyệt đối không ghi đè lên dòng đang khóa bằng chìa cũ hoặc bị hỏng.
    let rowId = row?.id
    if (copy && !isBlank(copy.fields) && !row?._locked && !row?._corrupted) {
      rowId = await saveCopy(copy, row)
    }

    if (rowId) await trashEntry(rowId)
    if (copy) removeCopy(userId, copy)
  } catch (error) {
    return getDbErrorMessage(error)
  }
}

// Lưu chữ của bản tạm lên Supabase. Trả về id của bài.
async function saveCopy(copy, row) {
  const { fields } = copy
  if (row && compareWithRow(copy, row) === 'same') return row.id

  if (!row || row.deleted_at) {
    // Bài cũ đã bị xóa ở nơi khác thì tạo bài mới, không ghi đè lên bài đã xóa.
    const draftKey = row || copy.id ? crypto.randomUUID() : copy.draftKey
    const newRow = await entryDb.insert({ draftKey, fields })
    if (newRow) return newRow.id
  } else {
    await entryDb.keepCurrentVersion(row.id) // cất bản đang có trước khi ghi đè
    const saved = await entryDb.update({ id: row.id, draftKey: copy.draftKey, updatedAt: row.updated_at, fields })
    if (saved) return saved.id
  }
  // Bài vừa bị đổi đúng lúc này. Báo lỗi để người dùng bấm lại, chữ vẫn còn trong bản tạm.
  throw { code: 'P0001', message: 'Bài vừa được sửa ở nơi khác, hãy thử lại' }
}
