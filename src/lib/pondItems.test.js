// Kiểm tra hàm thuần cho Ao sen.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canShowMore, getPondCounts, halfPrice, isPondAnimal, pickSellTarget, POND_GOODS } from './pondCatalog.js'

test('giá bán lại bằng nửa giá làm tròn xuống', () => {
  assert.equal(halfPrice(5), 2)
  assert.equal(halfPrice(3), 1)
  assert.equal(halfPrice(10), 5)
  assert.equal(halfPrice(15), 7)
  assert.equal(POND_GOODS.length, 12)
})

test('pickSellTarget ưu tiên bán món trong kho và bỏ qua món tặng', () => {
  const items = [
    { id: 'gift', kind: 'goldfish', is_gift: true, is_shown: true },
    { id: 'shown', kind: 'goldfish', is_gift: false, is_shown: true },
    { id: 'stored', kind: 'goldfish', is_gift: false, is_shown: false },
  ]
  assert.equal(pickSellTarget(items, 'goldfish')?.id, 'stored')
  assert.equal(pickSellTarget([items[0]], 'goldfish'), null)
  const counts = getPondCounts(items, 'goldfish')
  assert.equal(counts.owned, 3)
  assert.equal(counts.shown, 2)
  assert.equal(counts.stored, 1)
  assert.equal(counts.hasGift, true)
})

test('canShowMore kiểm tra giới hạn 14 con vật và 12 phụ kiện', () => {
  const animals = Array.from({ length: 14 }, (_, i) => ({ id: String(i), kind: 'goldfish', is_shown: true }))
  assert.equal(canShowMore(animals, 'animal'), false)
  assert.equal(canShowMore(animals.slice(1), 'animal'), true)
  const decor = Array.from({ length: 12 }, (_, i) => ({ id: String(i), kind: 'weed', is_shown: true }))
  assert.equal(canShowMore(decor, 'decor'), false)
  assert.equal(isPondAnimal('goldfish'), true)
  assert.equal(isPondAnimal('weed'), false)
})
