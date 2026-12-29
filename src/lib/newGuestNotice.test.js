// Kiểm tra hàm lưu và lấy hàng đợi khách mới mở khóa (src/lib/newGuestNotice.js).
import assert from 'node:assert/strict'
import test from 'node:test'
import { consumeNewGuests, queueNewGuests } from './newGuestNotice.js'

function createMemoryStorage() {
  const map = new Map()
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  }
}

test('queueNewGuests lọc loại hợp lệ và chống trùng', () => {
  const storage = createMemoryStorage()
  assert.deepEqual(queueNewGuests('u1', ['butterfly', 'invalid', 'butterfly', 'bee'], storage), ['butterfly', 'bee'])
  assert.deepEqual(queueNewGuests('u1', ['bee', 'snail'], storage), ['butterfly', 'bee', 'snail'])
})

test('consumeNewGuests trả về danh sách rồi xóa sạch', () => {
  const storage = createMemoryStorage()
  queueNewGuests('u1', ['bird', 'rabbit'], storage)
  assert.deepEqual(consumeNewGuests('u1', storage), ['bird', 'rabbit'])
  assert.deepEqual(consumeNewGuests('u1', storage), [])
})

test('hàng đợi phân tách theo từng userId', () => {
  const storage = createMemoryStorage()
  queueNewGuests('u1', ['butterfly'], storage)
  queueNewGuests('u2', ['rabbit'], storage)
  assert.deepEqual(consumeNewGuests('u1', storage), ['butterfly'])
  assert.deepEqual(consumeNewGuests('u2', storage), ['rabbit'])
})

test('thiếu userId hoặc danh sách rỗng thì không ghi', () => {
  const storage = createMemoryStorage()
  assert.deepEqual(queueNewGuests('', ['butterfly'], storage), [])
  assert.deepEqual(queueNewGuests('u1', [], storage), [])
  assert.deepEqual(consumeNewGuests('', storage), [])
})
