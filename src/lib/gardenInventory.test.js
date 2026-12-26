// Kiểm tra gardenInventory.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildGardenAnimals,
  getAnimalCounts,
  pickHideTarget,
  pickPhoneHomeAnimals,
  pickSellAnimalTarget,
  pickShownGardenAnimals,
  pickShowTarget,
} from './gardenInventory.js'

const CHARS = [
  { id: 'c1', kind: 'butterfly', is_shown: true, unlocked_at: '2026-12-01T00:00:00Z' },
  { id: 'c2', kind: 'bee', is_shown: true, unlocked_at: '2026-12-02T00:00:00Z' },
  { id: 'c3', kind: 'snail', is_shown: true, unlocked_at: '2026-12-03T00:00:00Z' },
  { id: 'c4', kind: 'jar', is_shown: true, unlocked_at: '2026-12-04T00:00:00Z' }, // cảnh vật -> bỏ qua
]

const BOUGHT = [
  { id: 'b1', kind: 'butterfly', is_shown: true, created_at: '2026-12-05T00:00:00Z' },
  { id: 'b2', kind: 'butterfly', is_shown: false, created_at: '2026-12-06T00:00:00Z' },
  { id: 'b3', kind: 'bee', is_shown: true, created_at: '2026-12-07T00:00:00Z' },
]

test('buildGardenAnimals tách đúng con tặng và con mua, bỏ qua cảnh vật', () => {
  const list = buildGardenAnimals(CHARS, BOUGHT)
  assert.equal(list.length, 6)
  assert.equal(list[0].instanceId, 'char:c1')
  assert.equal(list[0].isGift, true)
  assert.equal(list[3].instanceId, 'item:b1')
  assert.equal(list[3].isGift, false)
  assert.equal(list.some((x) => x.kind === 'jar'), false)
})

test('bấm − cất con mua thêm trước, hết mới tới con tặng', () => {
  const list = buildGardenAnimals(CHARS, BOUGHT)
  const hide1 = pickHideTarget(list, 'butterfly')
  assert.equal(hide1.instanceId, 'item:b1')

  const afterHide1 = list.map((x) => (x.instanceId === 'item:b1' ? { ...x, isShown: false } : x))
  const hide2 = pickHideTarget(afterHide1, 'butterfly')
  assert.equal(hide2.instanceId, 'char:c1')
})

test('bấm + thả con tặng trước, rồi con mua thêm', () => {
  const list = buildGardenAnimals(
    [{ id: 'c1', kind: 'butterfly', is_shown: false, unlocked_at: '2026-12-01T00:00:00Z' }],
    [{ id: 'b1', kind: 'butterfly', is_shown: false, created_at: '2026-12-02T00:00:00Z' }],
  )
  assert.equal(pickShowTarget(list, 'butterfly').instanceId, 'char:c1')
})

test('bán ưu tiên con trong kho, bỏ qua con tặng', () => {
  const list = buildGardenAnimals(CHARS, BOUGHT)
  assert.equal(pickSellAnimalTarget(list, 'butterfly').instanceId, 'item:b2')
  assert.equal(pickSellAnimalTarget(list, 'bee').instanceId, 'item:b3')
  assert.equal(pickSellAnimalTarget(list, 'snail'), null)
  assert.equal(getAnimalCounts(list, 'butterfly').owned, 3)
  assert.equal(getAnimalCounts(list, 'butterfly').canBuyMore, false)
})

test('pickShownGardenAnimals giới hạn tối đa 8 con, mỗi loài 1 con trước', () => {
  const chars = ['butterfly', 'bee', 'snail', 'bird', 'rabbit'].map((kind, i) => ({
    id: `c${i}`, kind, is_shown: true, unlocked_at: `2026-12-0${i + 1}T00:00:00Z`,
  }))
  const bought = [
    { id: 'b1', kind: 'butterfly', is_shown: true, created_at: '2026-12-10T00:00:00Z' },
    { id: 'b2', kind: 'butterfly', is_shown: true, created_at: '2026-12-11T00:00:00Z' },
    { id: 'b3', kind: 'bee', is_shown: true, created_at: '2026-12-12T00:00:00Z' },
    { id: 'b4', kind: 'bee', is_shown: true, created_at: '2026-12-13T00:00:00Z' },
    { id: 'b5', kind: 'snail', is_shown: true, created_at: '2026-12-14T00:00:00Z' },
  ]
  const picked = pickShownGardenAnimals(buildGardenAnimals(chars, bought), 8)
  assert.equal(picked.length, 8)
  const kinds = new Set(picked.map((x) => x.kind))
  assert.equal(kinds.size, 5)
})

test('pickPhoneHomeAnimals tối đa 3 con, mỗi loài 1 con trước, con mới nhất luôn có mặt', () => {
  const list = buildGardenAnimals(
    [
      { id: 'c1', kind: 'butterfly', is_shown: true, unlocked_at: '2026-12-01T00:00:00Z' },
      { id: 'c2', kind: 'bee', is_shown: true, unlocked_at: '2026-12-02T00:00:00Z' },
      { id: 'c3', kind: 'snail', is_shown: true, unlocked_at: '2026-12-03T00:00:00Z' },
    ],
    [
      { id: 'b1', kind: 'butterfly', is_shown: true, created_at: '2026-12-10T00:00:00Z' },
      { id: 'b2', kind: 'butterfly', is_shown: true, created_at: '2026-12-11T00:00:00Z' },
    ],
  )
  const picked = pickPhoneHomeAnimals(list, '2026-12-26')
  assert.equal(picked.length, 3)
  assert.equal(picked[0].instanceId, 'item:b2')
  assert.equal(new Set(picked.map((x) => x.kind)).size, 3)
})
