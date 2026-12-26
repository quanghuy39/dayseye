// Kiểm tra scenery.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getEligibleScenery, getSceneryProgressValue, SCENERY_LIST } from './scenery.js'

test('đủ 8 cảnh vật: 4 hiện rõ và 4 ẩn', () => {
  assert.equal(SCENERY_LIST.length, 8)
  assert.equal(SCENERY_LIST.filter((x) => !x.hidden).length, 4)
  assert.equal(SCENERY_LIST.filter((x) => x.hidden).length, 4)
})

test('từng cảnh vật: thiếu 1 chưa mở, đủ thì mở', () => {
  assert.deepEqual(getEligibleScenery({ wateredDays: 1, progress: {} }), [])
  assert.deepEqual(getEligibleScenery({ wateredDays: 2, progress: {} }), ['jar'])
  assert.deepEqual(getEligibleScenery({ wateredDays: ['2026-12-01', '2026-12-02'], progress: {} }), ['jar'])

  assert.deepEqual(getEligibleScenery({ progress: { opened_letters: 0 } }), [])
  assert.deepEqual(getEligibleScenery({ progress: { opened_letters: 1 } }), ['mailbox'])

  assert.deepEqual(getEligibleScenery({ progress: { max_month_moods: 4 } }), [])
  assert.deepEqual(getEligibleScenery({ progress: { max_month_moods: 5 } }), ['rainbow'])

  assert.deepEqual(getEligibleScenery({ progress: { answers_count: 29 } }), [])
  assert.deepEqual(getEligibleScenery({ progress: { answers_count: 30 } }), ['bench'])

  assert.deepEqual(getEligibleScenery({ progress: { flower_taps: 49 } }), [])
  assert.deepEqual(getEligibleScenery({ progress: { flower_taps: 50 } }), ['pinwheel'])

  assert.deepEqual(getEligibleScenery({ progress: { apple_drops: 9 } }), [])
  assert.deepEqual(getEligibleScenery({ progress: { apple_drops: 10 } }), ['basket'])

  assert.deepEqual(getEligibleScenery({ progress: { night_days: 2 } }), [])
  assert.deepEqual(getEligibleScenery({ progress: { night_days: 3 } }), ['lantern'])

  assert.deepEqual(getEligibleScenery({ progress: { morning_days: 2 } }), [])
  assert.deepEqual(getEligibleScenery({ progress: { morning_days: 3 } }), ['balloon'])
})

test('getSceneryProgressValue không trả số âm', () => {
  const jar = SCENERY_LIST.find((x) => x.kind === 'jar')
  assert.equal(getSceneryProgressValue(jar, { wateredDays: -3 }), 0)
})
