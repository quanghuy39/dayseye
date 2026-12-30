// Khóa toàn bộ dữ liệu cũ (Phần D) và mở khóa lại dữ liệu cũ bằng mã khôi phục cũ.
// Quy trình an toàn cho từng dòng: đọc -> khóa -> mở thử & so khớp từng chữ -> gọi reencrypt_row -> so lại bản trả về.
import { computeTextMark, decryptText, encryptText, isEncrypted, parseEncrypted } from './crypto.js'
import { toDay } from './dates.js'
import { isNetworkError } from './dbErrors.js'
import { entryDb } from './entries.js'
import { textToContent } from './expiredDrafts.js'
import { supabase } from './supabase.js'
import { getVaultState } from './vault.js'

const PAGE_SIZE = 500

function isPlainText(val) {
  return typeof val === 'string' && val.length > 0 && !isEncrypted(val)
}

function isPlainContent(val) {
  if (!val || typeof val !== 'object') return false
  if (typeof val.enc === 'string' && isEncrypted(val.enc)) return false
  const keys = Object.keys(val).filter((k) => k !== 'draftKey')
  return keys.length > 0
}

function isArchivedText(val, targetKeyId) {
  if (typeof val !== 'string' || !isEncrypted(val)) return false
  return parseEncrypted(val)?.keyId === targetKeyId
}

function isArchivedContent(val, targetKeyId) {
  if (!val || typeof val !== 'object' || typeof val.enc !== 'string') return false
  return parseEncrypted(val.enc)?.keyId === targetKeyId
}

function needsLock(table, row, targetArchivedKeyId) {
  const checkText = (v) => (targetArchivedKeyId ? isArchivedText(v, targetArchivedKeyId) : isPlainText(v))
  const checkContent = (v) => (targetArchivedKeyId ? isArchivedContent(v, targetArchivedKeyId) : isPlainContent(v))
  switch (table) {
    case 'entries':
    case 'entry_versions':
      return checkText(row.title) || checkText(row.content_text) || checkContent(row.content)
    case 'answers':
    case 'notes':
      return checkText(row.content)
    case 'letters':
      return checkText(row.title) || checkText(row.reply)
    case 'drafts':
      return checkText(row.title) || checkText(row.content)
    case 'achievements':
      return checkText(row.title) || checkText(row.detail)
    case 'categories':
    case 'moods':
    case 'note_kinds':
      return checkText(row.name)
    default:
      return false
  }
}

async function fetchAllTableRows(table, columns, orderCol = 'id') {
  const rows = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order(orderCol, { ascending: true })
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw error
    if (!data || data.length === 0) break
    rows.push(...data)
    if (data.length < PAGE_SIZE) break
  }
  return rows
}

// Giải mã một giá trị nguồn (chữ thường hoặc đã khóa bằng chìa archived).
async function decodeSourceText(val, oldKeysMap) {
  if (val === null || val === undefined || val === '') return val
  if (!isEncrypted(val)) return val
  return decryptText(val, oldKeysMap)
}

async function decodeSourceContent(val, oldKeysMap) {
  if (val === null || val === undefined) return null
  if (typeof val !== 'object') return val
  if (typeof val.enc === 'string' && isEncrypted(val.enc)) {
    const jsonStr = await decryptText(val.enc, oldKeysMap)
    const doc = JSON.parse(jsonStr)
    return val.draftKey !== undefined ? { ...doc, draftKey: val.draftKey } : doc
  }
  return val
}

function stableStringify(value) {
  if (value === null || value === undefined || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`
  const keys = Object.keys(value).sort()
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`
}

async function encryptAndVerifyText(plain, activeKeyId, activeKeyPair, activeKeysMap) {
  if (plain === null || plain === undefined || plain === '') return plain
  const enc = await encryptText(plain, activeKeyId, activeKeyPair.aesKey)
  const back = await decryptText(enc, activeKeysMap)
  if (back !== plain) {
    throw new Error('Kiểm tra đối chiếu sau khi khóa không khớp')
  }
  return enc
}

async function encryptAndVerifyContent(plainDoc, activeKeyId, activeKeyPair, activeKeysMap) {
  if (plainDoc === null || plainDoc === undefined) return null
  const draftKey = plainDoc.draftKey
  const rest = { ...plainDoc }
  delete rest.draftKey
  if (Object.keys(rest).length === 0) {
    return draftKey !== undefined ? { draftKey } : {}
  }
  const plainJson = JSON.stringify(rest)
  const enc = await encryptText(plainJson, activeKeyId, activeKeyPair.aesKey)
  const backJson = await decryptText(enc, activeKeysMap)
  if (backJson !== plainJson) {
    throw new Error('Kiểm tra đối chiếu nội dung bài viết không khớp')
  }
  return draftKey !== undefined ? { draftKey, enc } : { enc }
}

async function reencryptSingleRow(table, row, { activeKeyId, activeKeyPair, activeKeysMap, oldKeysMap, targetArchivedKeyId }) {
  const id = table === 'letter_contents' ? row.letter_id : row.id
  let expected = {}
  let next = {}
  let plainCheck = {}

  if (table === 'entries' || table === 'entry_versions') {
    const plainTitle = await decodeSourceText(row.title ?? '', oldKeysMap)
    const plainText = await decodeSourceText(row.content_text ?? '', oldKeysMap)
    const plainContent = await decodeSourceContent(row.content, oldKeysMap)
    const restContent = plainContent && typeof plainContent === 'object' ? { ...plainContent } : plainContent
    if (restContent && typeof restContent === 'object') delete restContent.draftKey

    const encTitle = await encryptAndVerifyText(plainTitle, activeKeyId, activeKeyPair, activeKeysMap)
    const encText = await encryptAndVerifyText(plainText, activeKeyId, activeKeyPair, activeKeysMap)
    const encContent = await encryptAndVerifyContent(plainContent, activeKeyId, activeKeyPair, activeKeysMap)
    const textMark = await computeTextMark(plainTitle ?? '', restContent ?? null, activeKeyPair.hmacKey)
    const isEmpty = !/\S/.test(plainTitle ?? '') && !/\S/.test(plainText ?? '')
    const textSize = (plainText ?? '').length

    expected = { title: row.title, content_text: row.content_text, content: row.content }
    next = {
      title: encTitle ?? '',
      content_text: encText ?? '',
      content: encContent,
      text_size: textSize,
      is_empty: isEmpty,
      text_mark: textMark,
    }
    plainCheck = { title: plainTitle ?? '', content_text: plainText ?? '', content: plainContent }
  } else if (table === 'answers' || table === 'notes' || table === 'letter_contents') {
    const plain = await decodeSourceText(row.content, oldKeysMap)
    const enc = await encryptAndVerifyText(plain, activeKeyId, activeKeyPair, activeKeysMap)
    expected = { content: row.content }
    next = { content: enc }
    plainCheck = { content: plain }
  } else if (table === 'letters') {
    // Với letters, có thể title đã khóa bằng active nhưng reply vẫn là chữ thường (hoặc ngược lại).
    const titleNeed = targetArchivedKeyId ? isArchivedText(row.title, targetArchivedKeyId) : isPlainText(row.title)
    const replyNeed = targetArchivedKeyId ? isArchivedText(row.reply, targetArchivedKeyId) : isPlainText(row.reply)
    const plainTitle = titleNeed ? await decodeSourceText(row.title, oldKeysMap) : null
    const plainReply = replyNeed ? await decodeSourceText(row.reply, oldKeysMap) : null
    const encTitle = titleNeed ? await encryptAndVerifyText(plainTitle, activeKeyId, activeKeyPair, activeKeysMap) : row.title
    const encReply = replyNeed ? await encryptAndVerifyText(plainReply, activeKeyId, activeKeyPair, activeKeysMap) : row.reply
    expected = { title: row.title, reply: row.reply }
    next = { title: encTitle, reply: encReply }
    plainCheck = { title: plainTitle, reply: plainReply, titleNeed, replyNeed }
  } else if (table === 'drafts') {
    const plainTitle = await decodeSourceText(row.title ?? '', oldKeysMap)
    const plainContent = await decodeSourceText(row.content ?? '', oldKeysMap)
    const encTitle = await encryptAndVerifyText(plainTitle, activeKeyId, activeKeyPair, activeKeysMap)
    const encContent = await encryptAndVerifyText(plainContent, activeKeyId, activeKeyPair, activeKeysMap)
    expected = { title: row.title, content: row.content }
    next = { title: encTitle ?? '', content: encContent ?? '' }
    plainCheck = { title: plainTitle ?? '', content: plainContent ?? '' }
  } else if (table === 'achievements') {
    const plainTitle = await decodeSourceText(row.title, oldKeysMap)
    const plainDetail = await decodeSourceText(row.detail ?? '', oldKeysMap)
    const encTitle = await encryptAndVerifyText(plainTitle, activeKeyId, activeKeyPair, activeKeysMap)
    const encDetail = await encryptAndVerifyText(plainDetail, activeKeyId, activeKeyPair, activeKeysMap)
    expected = { title: row.title, detail: row.detail }
    next = { title: encTitle, detail: encDetail ?? '' }
    plainCheck = { title: plainTitle, detail: plainDetail ?? '' }
  } else if (table === 'categories' || table === 'moods' || table === 'note_kinds') {
    const plainName = await decodeSourceText(row.name, oldKeysMap)
    const encName = await encryptAndVerifyText(plainName, activeKeyId, activeKeyPair, activeKeysMap)
    expected = { name: row.name }
    next = { name: encName }
    plainCheck = { name: plainName }
  }

  const { data: saved, error } = await supabase.rpc('reencrypt_row', {
    p_table: table,
    p_id: id,
    p_expected: expected,
    p_new: next,
  })
  if (error) throw error

  // So lại bản đã lưu trả về từ database với bản gốc trước khi khóa.
  if (table === 'entries' || table === 'entry_versions') {
    const sTitle = await decodeSourceText(saved.title ?? '', activeKeysMap)
    const sText = await decodeSourceText(saved.content_text ?? '', activeKeysMap)
    const sContent = await decodeSourceContent(saved.content, activeKeysMap)
    if (
      sTitle !== plainCheck.title ||
      sText !== plainCheck.content_text ||
      stableStringify(sContent) !== stableStringify(plainCheck.content)
    ) {
      throw new Error('Dữ liệu sau khi lưu không khớp bản gốc')
    }
  } else if (table === 'answers' || table === 'notes' || table === 'letter_contents') {
    const sContent = await decodeSourceText(saved.content, activeKeysMap)
    if (sContent !== plainCheck.content) throw new Error('Dữ liệu sau khi lưu không khớp bản gốc')
  } else if (table === 'letters') {
    if (plainCheck.titleNeed) {
      const sTitle = await decodeSourceText(saved.title, activeKeysMap)
      if (sTitle !== plainCheck.title) throw new Error('Tiêu đề thư sau khi lưu không khớp bản gốc')
    }
    if (plainCheck.replyNeed) {
      const sReply = await decodeSourceText(saved.reply, activeKeysMap)
      if (sReply !== plainCheck.reply) throw new Error('Phản hồi thư sau khi lưu không khớp bản gốc')
    }
  } else if (table === 'drafts') {
    const sTitle = await decodeSourceText(saved.title ?? '', activeKeysMap)
    const sContent = await decodeSourceText(saved.content ?? '', activeKeysMap)
    if (sTitle !== plainCheck.title || sContent !== plainCheck.content) {
      throw new Error('Bản nháp sau khi lưu không khớp bản gốc')
    }
  } else if (table === 'achievements') {
    const sTitle = await decodeSourceText(saved.title, activeKeysMap)
    const sDetail = await decodeSourceText(saved.detail ?? '', activeKeysMap)
    if (sTitle !== plainCheck.title || sDetail !== plainCheck.detail) {
      throw new Error('Thành tựu sau khi lưu không khớp bản gốc')
    }
  } else if (table === 'categories' || table === 'moods' || table === 'note_kinds') {
    const sName = await decodeSourceText(saved.name, activeKeysMap)
    if (sName !== plainCheck.name) throw new Error('Tên mục sau khi lưu không khớp bản gốc')
  }
}

const TABLE_SPECS = [
  ['categories', 'id, name', 'id'],
  ['moods', 'id, name', 'id'],
  ['note_kinds', 'id, name', 'id'],
  ['entries', 'id, title, content, content_text', 'id'],
  ['entry_versions', 'id, title, content, content_text', 'id'],
  ['answers', 'id, content', 'id'],
  ['letters', 'id, title, reply', 'id'],
  ['drafts', 'id, kind, question_date, letter_id, title, content, mood_id, secondary_mood_ids, archived_key_id, updated_at', 'id'],
  ['notes', 'id, content', 'id'],
  ['achievements', 'id, title, detail', 'id'],
]

// Chạy quy trình khóa (targetArchivedKeyId = null -> khóa bài cũ chữ thường;
// targetArchivedKeyId = uuid -> khóa lại bài đang khóa bằng chìa archived).
async function runMigrationPass({ targetArchivedKeyId = null, oldKeyPair = null, onProgress, signal }) {
  const { activeKeyId, activeKeyPair } = getVaultState()
  if (!activeKeyId || !activeKeyPair) {
    throw new Error('Chưa có chìa đang hoạt động')
  }
  const activeKeysMap = new Map([[activeKeyId, activeKeyPair]])
  const oldKeysMap = new Map([[activeKeyId, activeKeyPair]])
  if (targetArchivedKeyId && oldKeyPair) {
    oldKeysMap.set(targetArchivedKeyId, oldKeyPair)
  }

  const tasks = []
  let allLetters = []

  for (const [table, cols, orderCol] of TABLE_SPECS) {
    if (signal?.aborted) return { aborted: true, done: 0, total: 0 }
    const rows = await fetchAllTableRows(table, cols, orderCol)
    if (table === 'letters') allLetters = rows
    for (const row of rows) {
      if (needsLock(table, row, targetArchivedKeyId)) {
        tasks.push({ table, row })
      }
    }
  }

  // Nội dung thư (gồm cả thư còn niêm phong và thư đã xóa): lấy qua hàm riêng get_sealed_letter_for_lock.
  for (const letter of allLetters) {
    if (signal?.aborted) return { aborted: true, done: 0, total: 0 }
    const { data: content, error } = await supabase.rpc('get_sealed_letter_for_lock', {
      p_letter_id: letter.id,
    })
    if (error) {
      // Nếu thư đã được khóa bằng chìa active rồi thì hàm từ chối -> bỏ qua bình thường.
      if (error.code === '42501') continue
      throw error
    }
    const need = targetArchivedKeyId
      ? isArchivedText(content, targetArchivedKeyId)
      : isPlainText(content)
    if (need) {
      tasks.push({ table: 'letter_contents', row: { letter_id: letter.id, content } })
    }
  }

  const total = tasks.length
  let done = 0
  onProgress?.({ done, total })

  for (const task of tasks) {
    if (signal?.aborted) return { aborted: true, done, total }
    let currentRow = task.row
    const spec = TABLE_SPECS.find(([t]) => t === task.table)
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await reencryptSingleRow(task.table, currentRow, {
          activeKeyId,
          activeKeyPair,
          activeKeysMap,
          oldKeysMap,
          targetArchivedKeyId,
        })
        break
      } catch (err) {
        // Nếu dòng vừa đổi ở máy khác -> tự đọc lại bản mới nhất và thử lại, không dừng cả quá trình.
        if (/Dòng vừa thay đổi/i.test(err?.message ?? '') && attempt < 2 && spec) {
          const { data: fresh } = await supabase
            .from(task.table)
            .select(spec[1])
            .eq('id', currentRow.id)
            .maybeSingle()
          if (!fresh || !needsLock(task.table, fresh, targetArchivedKeyId)) break
          currentRow = fresh
          continue
        }
        const wrapped = new Error(err?.message || 'Lỗi khóa dữ liệu')
        wrapped.tableName = task.table
        wrapped.isNetwork = isNetworkError(err)
        throw wrapped
      }
    }
    done += 1
    onProgress?.({ done, total })
  }

  return { aborted: false, done, total }
}

// Khóa toàn bộ bài cũ (Phần D) và gọi finish_lock khi không còn dòng chữ thường nào.
export async function lockAllPlainRows({ onProgress, signal } = {}) {
  for (let pass = 0; pass < 3; pass++) {
    const res = await runMigrationPass({ onProgress, signal })
    if (res.aborted) return { done: false, aborted: true }
    const { data, error } = await supabase.rpc('finish_lock')
    if (error) throw error
    if (data?.done) return { done: true, total: res.total }
  }
  throw new Error('Vẫn còn dữ liệu chưa khóa xong. Hãy thử lại.')
}

function isEncryptedByActiveKeyOrEmpty(val, activeKeyId) {
  if (val === null || val === undefined || val === '') return true
  if (typeof val !== 'string' || !isEncrypted(val)) return false
  return parseEncrypted(val)?.keyId === activeKeyId
}

// Chuyển mọi dòng drafts còn archived_key_id != null nhưng chữ ĐÃ được khóa bằng chìa ĐANG DÙNG
// thành bài nháp nhật ký (dùng draftKey = draft.id để gọi lại nhiều lần vẫn chỉ ra đúng 1 bài).
// KHÔNG đụng dòng nháp còn khóa bằng chìa archived. Chỉ xóa dòng drafts khi bài mới đã có và chữ đọc lại khớp.
export async function promoteReencryptedArchivedDrafts({ signal } = {}) {
  const { activeKeyId, activeKeyPair } = getVaultState()
  if (!activeKeyId || !activeKeyPair) return { promoted: 0 }
  const activeKeysMap = new Map([[activeKeyId, activeKeyPair]])

  const { data: rows, error: listErr } = await supabase
    .from('drafts')
    .select('id, kind, question_date, letter_id, title, content, mood_id, secondary_mood_ids, archived_key_id, updated_at')
    .not('archived_key_id', 'is', null)
    .order('id', { ascending: true })
  if (listErr) throw listErr

  const readyRows = (rows ?? []).filter(
    (r) =>
      isEncryptedByActiveKeyOrEmpty(r.title, activeKeyId) &&
      isEncryptedByActiveKeyOrEmpty(r.content, activeKeyId),
  )
  if (readyRows.length === 0) return { promoted: 0 }

  const { data: defCats, error: catErr } = await supabase
    .from('categories')
    .select('id')
    .eq('is_default', true)
    .limit(1)
  if (catErr) throw catErr
  const defCatId = defCats?.[0]?.id
  if (!defCatId) {
    throw new Error('Không tìm thấy loại mặc định để chuyển bản nháp cũ')
  }

  let promoted = 0
  for (const draft of readyRows) {
    if (signal?.aborted) break
    const plainTitle = (await decodeSourceText(draft.title ?? '', activeKeysMap)) ?? ''
    const plainContent = (await decodeSourceText(draft.content ?? '', activeKeysMap)) ?? ''
    const expectedTitle = plainTitle.slice(0, 200)
    const draftDay = draft.question_date ?? toDay(new Date(draft.updated_at))
    const draftFields = {
      title: expectedTitle,
      content: textToContent(plainContent),
      content_text: plainContent,
      entry_date: draftDay,
      category_id: defCatId,
      mood_id: draft.mood_id ?? null,
      secondary_mood_ids: draft.secondary_mood_ids ?? [],
    }

    let created = await entryDb.insert({ draftKey: draft.id, fields: draftFields })
    if (!created) {
      created = await entryDb.findByDraftKey(draft.id)
    }
    if (!created) {
      throw new Error('Không tạo được bài nháp từ bản nháp cũ')
    }
    if ((created.title ?? '') !== expectedTitle || (created.content_text ?? '') !== plainContent) {
      throw new Error('Bài nháp vừa chuyển không khớp với bản nháp cũ')
    }

    const { error: delErr } = await supabase.from('drafts').delete().eq('id', draft.id)
    if (delErr) throw delErr
    promoted += 1
  }

  return { promoted }
}

// Mở lại các bài cũ đang khóa bằng một chìa archived rồi khóa lại bằng chìa active mới.
// Sau khi khóa lại xong, chuyển nốt mọi nháp cũ trùng ô đã mang chìa mới sang bài nháp nhật ký.
export async function reencryptArchivedRows({ oldKeyId, oldKeyPair, onProgress, signal }) {
  const res = await runMigrationPass({
    targetArchivedKeyId: oldKeyId,
    oldKeyPair,
    onProgress,
    signal,
  })
  if (!res.aborted) {
    await promoteReencryptedArchivedDrafts({ signal })
  }
  return res
}
