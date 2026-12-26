// Kiểm tra memories.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatMemoryAge, makeMemoryKey, parseMemoryKey, pickNextMemory } from './memoryMath.js'

const sample = [
  { key: 'entry:1', kind: 'entry', id: '1', date: '2026-05-01', mood_id: 'vui' },
  { key: 'entry:2', kind: 'entry', id: '2', date: '2026-05-02', mood_id: 'buon' },
  { key: 'answer:3', kind: 'answer', id: '3', date: '2026-05-03', mood_id: null },
]

test('pickNextMemory không trùng tờ vừa rút và rút hết một lượt mới lặp lại', () => {
  let seen = []
  let last = ''
  const picked = []
  for (let i = 0; i < 3; i++) {
    const { item, nextSeenKeys } = pickNextMemory(sample, { lastKey: last, seenKeys: seen, rand: () => 0 })
    assert.ok(item)
    assert.notEqual(item.key, last)
    picked.push(item.key)
    seen = nextSeenKeys
    last = item.key
  }
  assert.equal(new Set(picked).size, 3)

  // Lượt thứ 2: tự reset seen nhưng vẫn tránh tờ vừa rút (last).
  const round2 = pickNextMemory(sample, { lastKey: last, seenKeys: seen, rand: () => 0 })
  assert.ok(round2.item)
  assert.notEqual(round2.item.key, last)
  assert.equal(round2.nextSeenKeys.length, 1)
})

test('pickNextMemory lọc theo cảm xúc chỉ lấy nhật ký có cảm xúc đó', () => {
  const { item } = pickNextMemory(sample, { moodId: 'buon', rand: () => 0.9 })
  assert.equal(item?.key, 'entry:2')
  const empty = pickNextMemory(sample, { moodId: 'khong-co' })
  assert.equal(empty.item, null)
})

test('makeMemoryKey và parseMemoryKey xử lý đúng entry và answer', () => {
  assert.deepEqual(parseMemoryKey(makeMemoryKey('entry', 'abc')), { kind: 'entry', id: 'abc' })
  assert.deepEqual(parseMemoryKey(makeMemoryKey('answer', 'xyz')), { kind: 'answer', id: 'xyz' })
  assert.equal(parseMemoryKey('bad:123'), null)
  assert.equal(parseMemoryKey('entry:'), null)
})

test('formatMemoryAge trả về khoảng cách thời gian đúng', () => {
  assert.equal(formatMemoryAge('2026-12-25', '2026-12-26'), 'hôm qua')
  assert.equal(formatMemoryAge('2026-12-20', '2026-12-26'), '6 ngày trước')
  assert.equal(formatMemoryAge('2026-12-05', '2026-12-26'), '3 tuần trước')
  assert.equal(formatMemoryAge('2026-05-12', '2026-12-26'), '8 tháng trước')
  assert.equal(formatMemoryAge('2025-12-26', '2026-12-26'), '1 năm trước')
})
