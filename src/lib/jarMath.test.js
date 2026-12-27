// Kiểm tra jarMath.js (hũ Kỷ niệm và hũ hạt giống). Chạy bằng: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getMemoryJarPaperCount, getSeedJarCount } from './jarMath.js'

test('getMemoryJarPaperCount: chưa tải được, 0, biên và tăng dần', () => {
  assert.equal(getMemoryJarPaperCount(null), null)
  assert.equal(getMemoryJarPaperCount(undefined), null)
  assert.equal(getMemoryJarPaperCount(Number.NaN), null)
  assert.equal(getMemoryJarPaperCount(0), 0)
  assert.equal(getMemoryJarPaperCount(-5), 0)
  assert.equal(getMemoryJarPaperCount(1), 1)
  assert.equal(getMemoryJarPaperCount(10), 10)
  assert.equal(getMemoryJarPaperCount(15), 15)
  assert.ok(getMemoryJarPaperCount(16) >= 15)
  assert.ok(getMemoryJarPaperCount(100) > getMemoryJarPaperCount(15))
  assert.ok(getMemoryJarPaperCount(100) < 52)
  assert.equal(getMemoryJarPaperCount(365), 52)
  assert.equal(getMemoryJarPaperCount(500), 52)

  let prev = 0
  for (let i = 0; i <= 400; i++) {
    const val = getMemoryJarPaperCount(i)
    assert.ok(val >= prev, `tăng dần tại ${i}: ${prev} -> ${val}`)
    prev = val
  }
})

test('getSeedJarCount: chưa tải được, 0, biên và tăng dần', () => {
  assert.equal(getSeedJarCount(null), null)
  assert.equal(getSeedJarCount(undefined), null)
  assert.equal(getSeedJarCount(Number.NaN), null)
  assert.equal(getSeedJarCount(0), 0)
  assert.equal(getSeedJarCount(-3), 0)
  assert.equal(getSeedJarCount(1), 1)
  assert.equal(getSeedJarCount(10), 10)
  assert.ok(getSeedJarCount(11) >= 10)
  assert.ok(getSeedJarCount(100) > getSeedJarCount(10))
  assert.ok(getSeedJarCount(100) < 34)
  assert.equal(getSeedJarCount(300), 34)
  assert.equal(getSeedJarCount(500), 34)

  let prev = 0
  for (let i = 0; i <= 350; i++) {
    const val = getSeedJarCount(i)
    assert.ok(val >= prev, `tăng dần tại ${i}: ${prev} -> ${val}`)
    prev = val
  }
})
