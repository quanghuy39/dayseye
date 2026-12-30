// Các hàm thuần mã hóa đầu cuối bằng Web Crypto API của trình duyệt.
// Không gắn user_id vào dữ liệu mã hóa vì khôi phục sao lưu sẽ đổi user_id.

export const ENC_PREFIX = 'enc1:'
export const PBKDF2_ITERATIONS = 600_000
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const encoder = new TextEncoder()
// ignoreBOM: true để không tự xóa ký tự U+FEFF nếu nằm ở đầu chuỗi người dùng viết.
const decoder = new TextDecoder('utf-8', { ignoreBOM: true })

// Postgres UTF-8 không lưu được ký tự Unicode lẻ cặp (lone surrogate), nên dữ liệu cũ không có loại này.
// Với chữ mới gõ trên trình duyệt, chuẩn hóa trước khi khóa để mở lại luôn khớp từng ký tự.
export function sanitizeUnicode(text) {
  const s = String(text)
  if (typeof s.toWellFormed === 'function') return s.toWellFormed()
  return s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '\uFFFD')
}

// Chuyển Uint8Array sang base64 theo từng khối 32KB để không tràn stack với bài 1 MB.
export function bytesToBase64(bytes) {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

export function base64ToBytes(b64) {
  const binary = atob(b64)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i)
  }
  return out
}

export function isEncrypted(value) {
  return typeof value === 'string' && value.startsWith(ENC_PREFIX)
}

export function parseEncrypted(value) {
  if (!isEncrypted(value)) return null
  const secondColon = value.indexOf(':', ENC_PREFIX.length)
  if (secondColon === -1) return null
  const keyId = value.slice(ENC_PREFIX.length, secondColon)
  const b64 = value.slice(secondColon + 1)
  if (!keyId || !b64) return null
  return { keyId, b64 }
}

// Tạo chìa dữ liệu ngẫu nhiên 256-bit (32 byte) và key_id mới.
export function generateDataKeyBytes() {
  const rawBytes = new Uint8Array(32)
  crypto.getRandomValues(rawBytes)
  return { keyId: crypto.randomUUID(), rawBytes }
}

// Tạo cặp CryptoKey từ 32 byte gốc: aesKey dùng để khóa/mở chữ, hmacKey dùng để tạo text_mark.
// aesKey đặt extractable = true để có thể khóa lại bằng mật khẩu mới khi cần.
export async function importDataKey(rawBytes) {
  const aesKey = await crypto.subtle.importKey(
    'raw',
    rawBytes,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
  )
  const hkdfBase = await crypto.subtle.importKey('raw', rawBytes, 'HKDF', false, ['deriveKey'])
  const hmacKey = await crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: encoder.encode('dayseye-hmac-salt-v1'),
      info: encoder.encode('dayseye-text-mark-v1'),
    },
    hkdfBase,
    { name: 'HMAC', hash: 'SHA-256', length: 256 },
    false,
    ['sign'],
  )
  return { aesKey, hmacKey }
}

export async function exportDataKeyBytes(aesKey) {
  const buf = await crypto.subtle.exportKey('raw', aesKey)
  return new Uint8Array(buf)
}

// Mã hóa một chuỗi. Chuỗi rỗng và null giữ nguyên.
export async function encryptText(text, keyId, aesKey) {
  if (text === null || text === undefined || text === '') return text
  const iv = new Uint8Array(12)
  crypto.getRandomValues(iv)
  const plainBytes = encoder.encode(sanitizeUnicode(text))
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plainBytes)
  const combined = new Uint8Array(12 + cipherBuf.byteLength)
  combined.set(iv, 0)
  combined.set(new Uint8Array(cipherBuf), 12)
  return `${ENC_PREFIX}${keyId}:${bytesToBase64(combined)}`
}

// Giải mã một chuỗi enc1:<key_id>:<base64>. Chuỗi thường trả về nguyên gốc.
// keysMap: Map<keyId, { aesKey, hmacKey } | CryptoKey>
export async function decryptText(value, keysMap) {
  if (!isEncrypted(value)) return value
  const parsed = parseEncrypted(value)
  if (!parsed) {
    const err = new Error('Dữ liệu mã hóa không đúng định dạng')
    err.code = 'DECRYPT_FAILED'
    throw err
  }
  const entry = keysMap?.get?.(parsed.keyId)
  const aesKey = entry?.aesKey ?? entry
  if (!aesKey) {
    const err = new Error('Chưa có chìa để mở dữ liệu này')
    err.code = 'KEY_LOCKED'
    err.keyId = parsed.keyId
    throw err
  }
  try {
    const combined = base64ToBytes(parsed.b64)
    if (combined.length < 13) throw new Error('Thiếu dữ liệu')
    const iv = combined.subarray(0, 12)
    const cipher = combined.subarray(12)
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, cipher)
    return decoder.decode(plainBuf)
  } catch {
    const err = new Error('Không mở khóa được dữ liệu này')
    err.code = 'DECRYPT_FAILED'
    err.keyId = parsed.keyId
    throw err
  }
}

// Tạo dấu HMAC-SHA-256 cho tiêu đề và nội dung (dạng chữ thường trước khi khóa)
// để database biết chữ có đổi không mà không đọc được chữ.
export async function computeTextMark(title, content, hmacKey) {
  const payload = JSON.stringify([title ?? '', content ?? null])
  const sig = await crypto.subtle.sign('HMAC', hmacKey, encoder.encode(payload))
  const bytes = new Uint8Array(sig)
  let hex = ''
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0')
  }
  return hex
}

// --- Mật khẩu (PBKDF2-SHA-256, 600.000 vòng, salt 16 byte, normalize NFC) ---

async function derivePasswordKey(password, saltBytes, iterations) {
  const norm = String(password).normalize('NFC')
  const baseKey = await crypto.subtle.importKey('raw', encoder.encode(norm), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function wrapKeyWithPassword(rawDekBytes, password, iterations = PBKDF2_ITERATIONS) {
  const salt = new Uint8Array(16)
  const iv = new Uint8Array(12)
  crypto.getRandomValues(salt)
  crypto.getRandomValues(iv)
  const kek = await derivePasswordKey(password, salt, iterations)
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kek, rawDekBytes)
  const combined = new Uint8Array(12 + cipherBuf.byteLength)
  combined.set(iv, 0)
  combined.set(new Uint8Array(cipherBuf), 12)
  return {
    wrapped: bytesToBase64(combined),
    salt: bytesToBase64(salt),
    iterations,
  }
}

export async function unwrapKeyWithPassword(wrappedB64, saltB64, iterations, password) {
  const salt = base64ToBytes(saltB64)
  const combined = base64ToBytes(wrappedB64)
  if (combined.length < 13) throw new Error('Dữ liệu khóa không hợp lệ')
  const iv = combined.subarray(0, 12)
  const cipher = combined.subarray(12)
  const kek = await derivePasswordKey(password, salt, iterations)
  const rawBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, kek, cipher)
  return new Uint8Array(rawBuf)
}

// --- Mã khôi phục (120 bit = 15 byte -> 24 ký tự Crockford Base32, HKDF-SHA-256 có salt) ---

export function encodeCrockford120(bytes) {
  if (bytes.length !== 15) throw new Error('Mã khôi phục phải đúng 15 byte (120 bit)')
  let bits = 0
  let value = 0
  let out = ''
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i]
    bits += 8
    while (bits >= 5) {
      bits -= 5
      out += CROCKFORD[(value >>> bits) & 31]
    }
  }
  return out
}

export function normalizeRecoveryCode(input) {
  return String(input ?? '')
    .toUpperCase()
    .replace(/[\s-]+/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1')
}

export function formatRecoveryCode(code) {
  const clean = normalizeRecoveryCode(code)
  return clean.match(/.{1,4}/g)?.join('-') ?? clean
}

export function splitRecoveryGroups(code) {
  const clean = normalizeRecoveryCode(code)
  return clean.match(/.{1,4}/g) ?? []
}

export function decodeCrockford120(input) {
  const clean = normalizeRecoveryCode(input)
  if (clean.length !== 24) return null
  const out = new Uint8Array(15)
  let bits = 0
  let value = 0
  let idx = 0
  for (let i = 0; i < clean.length; i++) {
    const v = CROCKFORD.indexOf(clean[i])
    if (v === -1) return null
    value = (value << 5) | v
    bits += 5
    if (bits >= 8) {
      bits -= 8
      out[idx++] = (value >>> bits) & 255
    }
  }
  return out
}

export function generateRecoveryCode() {
  const bytes = new Uint8Array(15)
  crypto.getRandomValues(bytes)
  const raw = encodeCrockford120(bytes)
  return formatRecoveryCode(raw)
}

async function deriveRecoveryKey(codeBytes, saltBytes) {
  const baseKey = await crypto.subtle.importKey('raw', codeBytes, 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: saltBytes,
      info: encoder.encode('dayseye-recovery-v1'),
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function wrapKeyWithRecovery(rawDekBytes, recoveryCode) {
  const codeBytes = decodeCrockford120(recoveryCode)
  if (!codeBytes) throw new Error('Mã khôi phục không hợp lệ')
  const salt = new Uint8Array(16)
  const iv = new Uint8Array(12)
  crypto.getRandomValues(salt)
  crypto.getRandomValues(iv)
  const kek = await deriveRecoveryKey(codeBytes, salt)
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kek, rawDekBytes)
  const combined = new Uint8Array(12 + cipherBuf.byteLength)
  combined.set(iv, 0)
  combined.set(new Uint8Array(cipherBuf), 12)
  return {
    wrapped: bytesToBase64(combined),
    salt: bytesToBase64(salt),
  }
}

export async function unwrapKeyWithRecovery(wrappedB64, saltB64, recoveryCode) {
  const codeBytes = decodeCrockford120(recoveryCode)
  if (!codeBytes) throw new Error('Mã khôi phục không đúng định dạng')
  const salt = base64ToBytes(saltB64)
  const combined = base64ToBytes(wrappedB64)
  if (combined.length < 13) throw new Error('Dữ liệu khóa không hợp lệ')
  const iv = combined.subarray(0, 12)
  const cipher = combined.subarray(12)
  const kek = await deriveRecoveryKey(codeBytes, salt)
  const rawBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, kek, cipher)
  return new Uint8Array(rawBuf)
}
