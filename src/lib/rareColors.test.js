// Kiểm tra rareColors.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getEligibleRareKinds, RARE_COLORS } from './rareColors.js'

const ALL = ['butterfly', 'bee', 'snail', 'bird', 'rabbit']

test('mốc màu hiếm: 89 chưa có, 90 có bướm, 210 có đủ 5 loài', () => {
  assert.deepEqual(getEligibleRareKinds(89, ALL), [])
  assert.deepEqual(getEligibleRareKinds(90, ALL), ['butterfly'])
  assert.deepEqual(getEligibleRareKinds(120, ALL), ['butterfly', 'bee'])
  assert.deepEqual(getEligibleRareKinds(150, ALL), ['butterfly', 'bee', 'snail'])
  assert.deepEqual(getEligibleRareKinds(180, ALL), ['butterfly', 'bee', 'snail', 'bird'])
  assert.deepEqual(getEligibleRareKinds(210, ALL), ALL)
})

test('chỉ mở màu hiếm cho loài đã mở trong characters', () => {
  assert.deepEqual(getEligibleRareKinds(210, ['butterfly', 'bee']), ['butterfly', 'bee'])
  assert.equal(RARE_COLORS.butterfly.label, 'xanh biển')
})
