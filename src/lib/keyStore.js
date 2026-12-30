// Lưu chìa dữ liệu trong IndexedDB theo user_id và key_id.
// Nếu trình duyệt chặn IndexedDB thì chỉ giữ trong bộ nhớ RAM.
// Không bao giờ ghi mật khẩu, chìa hay mã khôi phục vào localStorage hoặc console.
import { importDataKey } from './crypto.js'

const DB_NAME = 'dayseye-keys'
const STORE_NAME = 'keys'
const DB_VERSION = 1

// Bộ nhớ dự phòng khi IndexedDB không mở được (ví dụ tab ẩn danh chặn lưu trữ).
const memoryKeys = new Map() // `${userId}:${keyId}` -> { aesKey, hmacKey }

// Mật khẩu tạm trong RAM ngay lúc đăng nhập / đăng ký để tự mở hoặc bật khóa. Dùng xong xóa ngay.
let pendingLoginPassword = null
let pendingFromRegister = false

export function setPendingLoginPassword(email, password, { fromRegister = false } = {}) {
  pendingLoginPassword = { email: String(email ?? '').trim().toLowerCase(), password: String(password ?? '') }
  pendingFromRegister = Boolean(fromRegister)
}

export function isPendingFromRegister() {
  return pendingFromRegister
}

export function takePendingLoginPassword(email) {
  const current = pendingLoginPassword
  pendingLoginPassword = null
  if (!current) return null
  if (email && current.email && current.email !== String(email).trim().toLowerCase()) return null
  return current.password
}

export function peekPendingLoginPassword(email) {
  if (!pendingLoginPassword) return null
  if (email && pendingLoginPassword.email && pendingLoginPassword.email !== String(email).trim().toLowerCase()) {
    return null
  }
  return pendingLoginPassword.password
}

export function clearPendingLoginPassword() {
  pendingLoginPassword = null
  pendingFromRegister = false
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB không khả dụng'))
      return
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('by_user', 'userId', { unique: false })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Không mở được IndexedDB'))
  })
}

function idbReq(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveLocalKey(userId, keyId, rawBytes) {
  const pair = await importDataKey(rawBytes)
  const id = `${userId}:${keyId}`
  memoryKeys.set(id, pair)
  try {
    const db = await openDb()
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      await idbReq(tx.objectStore(STORE_NAME).put({ id, userId, keyId, aesKey: pair.aesKey }))
    } finally {
      db.close()
    }
  } catch {
    // IndexedDB bị chặn -> vẫn hoạt động bình thường nhờ memoryKeys.
  }
  return pair
}

export async function loadLocalKey(userId, keyId) {
  const id = `${userId}:${keyId}`
  if (memoryKeys.has(id)) return memoryKeys.get(id)
  try {
    const db = await openDb()
    try {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const record = await idbReq(tx.objectStore(STORE_NAME).get(id))
      if (!record?.aesKey) return null
      const rawBuf = await crypto.subtle.exportKey('raw', record.aesKey)
      const pair = await importDataKey(new Uint8Array(rawBuf))
      memoryKeys.set(id, pair)
      return pair
    } finally {
      db.close()
    }
  } catch {
    return null
  }
}

// Chỉ gọi khi người dùng TỰ BẤM đăng xuất. Không gọi khi hết phiên hay đặt lại mật khẩu.
export async function clearLocalKeysForUser(userId) {
  for (const k of [...memoryKeys.keys()]) {
    if (k.startsWith(`${userId}:`)) memoryKeys.delete(k)
  }
  try {
    const db = await openDb()
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const index = store.index('by_user')
      const records = await idbReq(index.getAll(userId))
      for (const rec of records) {
        await idbReq(store.delete(rec.id))
      }
    } finally {
      db.close()
    }
  } catch {
    // Bỏ qua nếu IndexedDB không khả dụng
  }
}
