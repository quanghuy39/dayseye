// Kiểm tra tự động các hàm mã hóa thuần trong crypto.js.
import assert from 'node:assert/strict'
import test from 'node:test'
import {
  computeTextMark,
  decodeCrockford120,
  decryptText,
  encryptText,
  exportDataKeyBytes,
  formatRecoveryCode,
  generateDataKeyBytes,
  generateRecoveryCode,
  importDataKey,
  isEncrypted,
  normalizeRecoveryCode,
  parseEncrypted,
  unwrapKeyWithPassword,
  unwrapKeyWithRecovery,
  wrapKeyWithPassword,
  wrapKeyWithRecovery,
} from './crypto.js'

test('mã hóa và giải mã tiếng Việt, emoji, chuỗi rỗng và null', async () => {
  const { keyId, rawBytes } = generateDataKeyBytes()
  const key = await importDataKey(rawBytes)
  const keys = new Map([[keyId, key]])

  assert.equal(await encryptText('', keyId, key.aesKey), '')
  assert.equal(await encryptText(null, keyId, key.aesKey), null)
  assert.equal(await decryptText('', keys), '')
  assert.equal(await decryptText(null, keys), null)
  assert.equal(await decryptText('chữ thường chưa khóa', keys), 'chữ thường chưa khóa')

  const sample = 'Hôm nay trời mưa nhẹ 🌧️🌸 — "Đi bộ quanh hồ" với mẹ!\nDòng 2: ăâđêôơư ĂÂĐÊÔƠƯ 💛'
  const c1 = await encryptText(sample, keyId, key.aesKey)
  const c2 = await encryptText(sample, keyId, key.aesKey)
  assert.ok(isEncrypted(c1))
  assert.notEqual(c1, c2, 'mỗi lần khóa phải dùng IV ngẫu nhiên khác nhau')
  assert.equal(parseEncrypted(c1).keyId, keyId)
  assert.equal(await decryptText(c1, keys), sample)
  assert.equal(await decryptText(c2, keys), sample)

  // Chuỗi có ký tự U+FEFF (BOM) ở đầu phải giữ nguyên đúng ký tự đầu tiên.
  const bomText = '\uFEFFBài viết có BOM ở đầu 🌸'
  const encBom = await encryptText(bomText, keyId, key.aesKey)
  assert.equal(await decryptText(encBom, keys), bomText)

  // Ký tự Unicode lẻ cặp (lone surrogate) được chuẩn hóa an toàn, không mất các ký tự xung quanh.
  const lone = 'Trước \uD800 sau'
  const encLone = await encryptText(lone, keyId, key.aesKey)
  assert.equal(await decryptText(encLone, keys), 'Trước \uFFFD sau')
})

test('mã hóa và giải mã bài dài hơn 1 MB không lỗi tràn stack', async () => {
  const { keyId, rawBytes } = generateDataKeyBytes()
  const key = await importDataKey(rawBytes)
  const keys = new Map([[keyId, key]])

  const big = 'Nhật ký ngày nắng đẹp 🌻 '.repeat(50_000) // > 1.2 MB UTF-8
  assert.ok(new TextEncoder().encode(big).length > 1_000_000)
  const enc = await encryptText(big, keyId, key.aesKey)
  const dec = await decryptText(enc, keys)
  assert.equal(dec, big)
})

test('sai chìa hoặc dữ liệu bị sửa 1 ký tự phải báo lỗi', async () => {
  const k1 = generateDataKeyBytes()
  const k2 = generateDataKeyBytes()
  const key1 = await importDataKey(k1.rawBytes)
  const key2 = await importDataKey(k2.rawBytes)

  const enc = await encryptText('bí mật quan trọng', k1.keyId, key1.aesKey)

  // Không có chìa k1 -> KEY_LOCKED
  await assert.rejects(
    () => decryptText(enc, new Map([[k2.keyId, key2]])),
    (err) => err.code === 'KEY_LOCKED' && err.keyId === k1.keyId,
  )

  // Sai chìa gán nhầm vào k1 -> DECRYPT_FAILED
  await assert.rejects(
    () => decryptText(enc, new Map([[k1.keyId, key2]])),
    (err) => err.code === 'DECRYPT_FAILED',
  )

  // Sửa 1 ký tự nằm giữa phần base64 (tránh bit padding ở cuối) -> DECRYPT_FAILED
  const pos = enc.length - 10
  const flipped = enc[pos] === 'A' ? 'B' : 'A'
  const tampered = enc.slice(0, pos) + flipped + enc.slice(pos + 1)
  await assert.rejects(
    () => decryptText(tampered, new Map([[k1.keyId, key1]])),
    (err) => err.code === 'DECRYPT_FAILED',
  )
})

test('khóa và mở chìa bằng mật khẩu (normalize NFC)', async () => {
  const { rawBytes } = generateDataKeyBytes()
  // Dùng số vòng nhỏ trong unit test để chạy nhanh; hàm vẫn mặc định 600.000
  const nfc = 'mật khẩu tiếng Việt 123'.normalize('NFC')
  const nfd = nfc.normalize('NFD')
  assert.notEqual(nfc, nfd)

  const wrapped = await wrapKeyWithPassword(rawBytes, nfc, 1000)
  const unwrapped = await unwrapKeyWithPassword(wrapped.wrapped, wrapped.salt, wrapped.iterations, nfd)
  assert.deepEqual(unwrapped, rawBytes)

  await assert.rejects(() => unwrapKeyWithPassword(wrapped.wrapped, wrapped.salt, wrapped.iterations, 'sai mật khẩu'))
})

test('mã khôi phục 24 ký tự Crockford Base32: không phân biệt hoa thường, dấu cách, gạch, O/0, I/L/1', async () => {
  const { rawBytes } = generateDataKeyBytes()
  const code = generateRecoveryCode()
  assert.equal(normalizeRecoveryCode(code).length, 24)
  assert.equal(code.split('-').length, 6)

  const wrapped = await wrapKeyWithRecovery(rawBytes, code)

  // Nhập chữ thường, thêm dấu cách, thay 0->o, 1->l/i
  const messy = code
    .toLowerCase()
    .replaceAll('-', '  ')
    .replaceAll('0', 'o')
    .replaceAll('1', 'l')
  const unwrapped = await unwrapKeyWithRecovery(wrapped.wrapped, wrapped.salt, messy)
  assert.deepEqual(unwrapped, rawBytes)

  // Sai mã -> lỗi
  const wrongCode = generateRecoveryCode()
  await assert.rejects(() => unwrapKeyWithRecovery(wrapped.wrapped, wrapped.salt, wrongCode))

  // Ký tự không hợp lệ (U không có trong Crockford)
  assert.equal(decodeCrockford120('UUUU-UUUU-UUUU-UUUU-UUUU-UUUU'), null)
  assert.equal(formatRecoveryCode(normalizeRecoveryCode(code)), code)
})

test('text_mark ổn định theo nội dung và đổi khi nội dung đổi', async () => {
  const { rawBytes } = generateDataKeyBytes()
  const key = await importDataKey(rawBytes)
  const exported = await exportDataKeyBytes(key.aesKey)
  assert.deepEqual(exported, rawBytes)

  const m1 = await computeTextMark('Tiêu đề', { type: 'doc', content: [] }, key.hmacKey)
  const m2 = await computeTextMark('Tiêu đề', { type: 'doc', content: [] }, key.hmacKey)
  const m3 = await computeTextMark('Tiêu đề khác', { type: 'doc', content: [] }, key.hmacKey)
  assert.equal(m1, m2)
  assert.notEqual(m1, m3)
  assert.equal(m1.length, 64)
})
