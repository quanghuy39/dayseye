// Kiểm tra bộ nhớ tạm trong RAM theo từng người dùng (pageCache.js).
import assert from 'node:assert/strict'
import test from 'node:test'
import { clearCache, readCache, writeCache } from './pageCache.js'

test('đọc khi chưa ghi trả về null', () => {
  clearCache()
  assert.equal(readCache('user-a', 'garden:2026-12'), null)
})

test('ghi và đọc lại cùng userId', () => {
  clearCache()
  const value = { days: [1, 2, 3] }
  writeCache('user-a', 'garden:2026-12', value)
  assert.deepEqual(readCache('user-a', 'garden:2026-12'), value)
  assert.equal(readCache('user-a', 'khong-co'), null)
})

test('khác userId đọc ra null và ghi mới tự xóa dữ liệu người cũ', () => {
  clearCache()
  writeCache('user-a', 'characters', { list: ['bee'] })
  assert.equal(readCache('user-b', 'characters'), null)

  writeCache('user-b', 'home-question', { day: '2026-12-27' })
  assert.equal(readCache('user-a', 'characters'), null)
  assert.deepEqual(readCache('user-b', 'home-question'), { day: '2026-12-27' })
})

test('clearCache xóa toàn bộ dữ liệu', () => {
  clearCache()
  writeCache('user-a', 'characters', { list: ['bird'] })
  clearCache()
  assert.equal(readCache('user-a', 'characters'), null)
})

test('userId trống thì không lưu và đọc ra null', () => {
  clearCache()
  writeCache(null, 'characters', { list: ['bee'] })
  writeCache('', 'characters', { list: ['bee'] })
  assert.equal(readCache(null, 'characters'), null)
  assert.equal(readCache('', 'characters'), null)
})
