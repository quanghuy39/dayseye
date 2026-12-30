// Giữ chìa mã hóa đang mở trong bộ nhớ RAM và cung cấp hàm khóa/mở dữ liệu dùng chung cho mọi API.
// Không bao giờ gửi chữ chưa khóa khi tài khoản đã bật khóa mà thiếu chìa.
import { computeTextMark, decryptText, encryptText, isEncrypted, parseEncrypted } from './crypto.js'

let currentUserId = null
let activeKeyId = null
let activeKeyPair = null // { aesKey, hmacKey }
const keysMap = new Map() // keyId -> { aesKey, hmacKey }
let archivedKeyIds = new Set()
let userHasKeyRecord = false // true khi user có dòng trong user_keys

export function setVaultKeys({ userId, keyId, keyPair, archivedIds = [], hasKey = true }) {
  currentUserId = userId ?? null
  activeKeyId = keyId ?? null
  activeKeyPair = keyPair ?? null
  userHasKeyRecord = Boolean(hasKey)
  archivedKeyIds = new Set(archivedIds)
  keysMap.clear()
  if (keyId && keyPair) {
    keysMap.set(keyId, keyPair)
  }
}

export function addTemporaryKey(keyId, keyPair) {
  if (keyId && keyPair) keysMap.set(keyId, keyPair)
}

export function clearVault() {
  currentUserId = null
  activeKeyId = null
  activeKeyPair = null
  userHasKeyRecord = false
  archivedKeyIds = new Set()
  keysMap.clear()
}

export function getVaultState() {
  return {
    userId: currentUserId,
    activeKeyId,
    activeKeyPair,
    hasActiveKey: Boolean(activeKeyId && activeKeyPair),
    hasKeyRecord: userHasKeyRecord,
    archivedKeyIds,
  }
}

export function hasActiveKey() {
  return Boolean(activeKeyId && activeKeyPair)
}

export function isArchivedKeyId(keyId) {
  return Boolean(keyId && archivedKeyIds.has(keyId))
}

export function getEncryptedKeyId(value) {
  if (typeof value === 'string') return parseEncrypted(value)?.keyId ?? null
  if (value && typeof value === 'object' && typeof value.enc === 'string') {
    return parseEncrypted(value.enc)?.keyId ?? null
  }
  return null
}

// Kiểm tra một dòng (entry, letter, answer, note, achievement...) có đang bị khóa bởi chìa cũ không.
export function isRowLockedByArchivedKey(row) {
  if (!row || typeof row !== 'object') return false
  if (row._locked) return true
  const fields = ['title', 'content', 'content_text', 'reply', 'detail', 'name']
  for (const f of fields) {
    const kid = getEncryptedKeyId(row[f])
    if (kid && archivedKeyIds.has(kid)) return true
  }
  return false
}

function requireActiveKey() {
  if (!activeKeyId || !activeKeyPair) {
    const err = new Error('Chưa mở khóa nhật ký. Chữ của bạn vẫn được giữ tạm trên máy này.')
    err.code = 'MISSING_KEY'
    throw err
  }
  return { keyId: activeKeyId, keyPair: activeKeyPair }
}

// Mã hóa một chuỗi văn bản trước khi gửi lên Supabase.
// Chuỗi rỗng hoặc null giữ nguyên. Thiếu chìa -> ném lỗi, KHÔNG BAO GIỜ gửi chữ thường.
export async function encryptField(text) {
  if (text === null || text === undefined || text === '') return text
  const { keyId, keyPair } = requireActiveKey()
  return encryptText(String(text), keyId, keyPair.aesKey)
}

// Mã hóa cột entries.content thành {"draftKey": "...", "enc": "enc1:..."}.
// draftKey để ngoài để giữ unique index và bộ tự lưu tìm theo nó.
export async function encryptEntryContent(content) {
  if (content === null || content === undefined) return null
  if (typeof content !== 'object') return content
  const draftKey = content.draftKey
  // Tách phần nội dung TipTap ra khỏi draftKey
  const rest = { ...content }
  delete rest.draftKey
  if (Object.keys(rest).length === 0) {
    return draftKey !== undefined ? { draftKey } : {}
  }
  const { keyId, keyPair } = requireActiveKey()
  const enc = await encryptText(JSON.stringify(rest), keyId, keyPair.aesKey)
  return draftKey !== undefined ? { draftKey, enc } : { enc }
}

// Tính 3 cột phụ trợ cho entries / entry_versions từ chữ thường trước khi mã hóa.
export async function buildEntryCryptoMeta(title, content, contentText) {
  const { keyPair } = requireActiveKey()
  const cleanTitle = title ?? ''
  const cleanText = contentText ?? ''
  const restContent = content && typeof content === 'object' ? { ...content } : content
  if (restContent && typeof restContent === 'object') delete restContent.draftKey

  const isEmpty = !/\S/.test(cleanTitle) && !/\S/.test(cleanText)
  const textSize = cleanText.length
  const textMark = await computeTextMark(cleanTitle, restContent ?? null, keyPair.hmacKey)
  return { text_size: textSize, is_empty: isEmpty, text_mark: textMark }
}

// Các cột chứa chữ người dùng có thể được mã hóa.
const TEXT_FIELDS = new Set(['title', 'content', 'content_text', 'reply', 'detail', 'name'])

// Giải mã đệ quy kết quả trả về từ Supabase (mảng, object, bảng nối category/mood/kind/letter_contents).
// - Dòng khóa bằng chìa archived chưa mở: gắn _locked = true, _lockedKeyId.
//   Riêng category/mood/note_kind: đặt tên hiển thị tạm "Cá nhân" (nếu is_default) hoặc "Chưa có tên".
// - Dòng bị hỏng dữ liệu (DECRYPT_FAILED): gắn _corrupted = true, các dòng khác vẫn mở bình thường.
export async function openData(value) {
  if (value === null || value === undefined) return value
  if (typeof value === 'string') {
    if (!isEncrypted(value)) return value
    return decryptText(value, keysMap)
  }
  if (Array.isArray(value)) {
    return Promise.all(value.map((item) => openData(item)))
  }
  if (typeof value !== 'object') return value

  const out = { ...value }
  let lockedKeyId = null
  let corrupted = false

  for (const key of Object.keys(out)) {
    const val = out[key]
    if (val === null || val === undefined) continue

    // Cột entries.content hoặc entry_versions.content dạng { draftKey?, enc: 'enc1:...' }
    if (key === 'content' && typeof val === 'object' && !Array.isArray(val) && typeof val.enc === 'string') {
      try {
        const plainJson = await decryptText(val.enc, keysMap)
        const doc = JSON.parse(plainJson)
        out.content = val.draftKey !== undefined ? { ...doc, draftKey: val.draftKey } : doc
      } catch (err) {
        if (err.code === 'KEY_LOCKED') {
          lockedKeyId = err.keyId
          out.content = val.draftKey !== undefined ? { draftKey: val.draftKey } : null
        } else {
          corrupted = true
          out.content = val.draftKey !== undefined ? { draftKey: val.draftKey } : null
        }
      }
      continue
    }

    // Các cột văn bản enc1:...
    if (TEXT_FIELDS.has(key) && typeof val === 'string' && isEncrypted(val)) {
      try {
        out[key] = await decryptText(val, keysMap)
      } catch (err) {
        if (err.code === 'KEY_LOCKED') {
          lockedKeyId = err.keyId
          if (key === 'name') {
            out.name = out.is_default ? 'Cá nhân' : 'Chưa có tên'
            out._lockedName = true
          } else {
            out[key] = ''
          }
        } else {
          corrupted = true
          if (key === 'name') {
            out.name = out.is_default ? 'Cá nhân' : 'Chưa có tên'
            out._corruptedName = true
          } else {
            out[key] = ''
          }
        }
      }
      continue
    }

    // Bảng nối lồng nhau (category, mood, kind, letter_contents...) hoặc mảng con
    if (typeof val === 'object') {
      // Bỏ qua TipTap JSON đã mở (có type: 'doc') để không tốn công duyệt sâu vô ích
      if (key === 'content' && val.type === 'doc') continue
      out[key] = await openData(val)
      if (key === 'letter_contents' && out[key]?._locked) {
        lockedKeyId = out[key]._lockedKeyId ?? lockedKeyId
      }
      if (key === 'letter_contents' && out[key]?._corrupted) {
        corrupted = true
      }
    }
  }

  if (lockedKeyId) {
    out._locked = true
    out._lockedKeyId = lockedKeyId
  }
  if (corrupted) {
    out._corrupted = true
  }
  return out
}
