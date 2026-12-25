// Kiểm tra hills.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getHillY } from './hills.js'

const HILL = 'M-540 0C-300 0-120 48 120 48S540 0 780 0S1200 48 1440 48V392H-540Z'

test('độ cao của đồi tại đỉnh, chân và giữa', () => {
  assert.equal(Math.round(getHillY(HILL, 120)), 48)
  assert.equal(Math.round(getHillY(HILL, 780)), 0)
  assert.equal(Math.round(getHillY(HILL, 450)), 24) // chính giữa hai điểm trên
  assert.equal(Math.round(getHillY(HILL, 1110)), 24)
})
