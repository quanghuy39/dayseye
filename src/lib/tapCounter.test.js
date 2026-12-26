// Kiểm tra tapCounter.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { takeTapBatch } from './tapMath.js'

test('takeTapBatch tách tối đa 50 mỗi loại và giữ phần còn lại', () => {
  const b1 = takeTapBatch({ flowers: 120, apples: 65 })
  assert.deepEqual(b1.send, { flowers: 50, apples: 50 })
  assert.deepEqual(b1.rest, { flowers: 70, apples: 15 })

  const b2 = takeTapBatch(b1.rest)
  assert.deepEqual(b2.send, { flowers: 50, apples: 15 })
  assert.deepEqual(b2.rest, { flowers: 20, apples: 0 })

  const b3 = takeTapBatch(b2.rest)
  assert.deepEqual(b3.send, { flowers: 20, apples: 0 })
  assert.deepEqual(b3.rest, { flowers: 0, apples: 0 })
})

test('takeTapBatch an toàn với giá trị rỗng hoặc âm', () => {
  assert.deepEqual(takeTapBatch({ flowers: -5, apples: null }), {
    send: { flowers: 0, apples: 0 },
    rest: { flowers: 0, apples: 0 },
  })
})
