// Kiểm tra guests.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays } from './dates.js'
import { getLongestStreak, getStreak } from './garden.js'
import { findNewGuest, getFreeSpots, getGuests, getSpots } from './guests.js'

const TODAY = '2026-12-25'
const range = (from, count) => Array.from({ length: count }, (_, index) => addDays(from, index))
const lastDays = (count) => range(addDays(TODAY, 1 - count), count) // count ngày liền nhau, kết thúc hôm nay

test('số khách theo chuỗi dài nhất', () => {
  assert.deepEqual(getGuests(0), [])
  assert.deepEqual(getGuests(2), [])
  assert.deepEqual(getGuests(3), ['butterfly'])
  assert.deepEqual(getGuests(6), ['butterfly'])
  assert.deepEqual(getGuests(7), ['butterfly', 'bee'])
  assert.deepEqual(getGuests(29), ['butterfly', 'bee'])
  assert.deepEqual(getGuests(30), ['butterfly', 'bee', 'bird'])
})

test('đứt chuỗi: khách vẫn ở lại', () => {
  const days = range('2026-12-01', 7)
  assert.equal(getStreak(days, TODAY), 0)
  assert.deepEqual(getGuests(getLongestStreak(days)), ['butterfly', 'bee'])
})

test('khách vừa tới khi lần đầu chạm mốc', () => {
  const find = (count) => findNewGuest({ onTimeDays: lastDays(count), today: TODAY, onTimeCount: 1 })
  assert.deepEqual([1, 2, 3, 4, 6, 7, 8, 29, 30, 31].map(find), [
    null, null, 'butterfly', null, null, 'bee', null, null, 'bird', null,
  ])
})

test('đạt lại mốc cũ: không báo lần nữa', () => {
  const onTimeDays = [...range('2026-12-01', 4), ...lastDays(3)]
  assert.equal(findNewGuest({ onTimeDays, today: TODAY, onTimeCount: 1 }), null)
  // Trước đây dài nhất 4 ngày, hôm nay lên 7 thì ong mới tới.
  const longer = [...range('2026-12-01', 4), ...lastDays(7)]
  assert.equal(findNewGuest({ onTimeDays: longer, today: TODAY, onTimeCount: 1 }), 'bee')
})

test('viết bài thứ hai trong ngày: không báo lần nữa', () => {
  assert.equal(findNewGuest({ onTimeDays: lastDays(3), today: TODAY, onTimeCount: 2 }), null)
})

test('viết bù không làm khách tới', () => {
  // Bài viết bù không làm hôm nay thành đúng ngày, và ngày đó không có trong onTimeDays.
  assert.equal(findNewGuest({ onTimeDays: lastDays(3).slice(0, 2), today: TODAY, onTimeCount: 0 }), null)
})

// Khu vườn giả: states là trạng thái từng ngày, mọi ngày nằm trên một hàng.
function makeSpots(states, tone = 1) {
  const days = states.map((state, index) => ({ day: addDays('2026-12-01', index), state }))
  const places = states.map((_, index) => ({ x: 100 * index, y: 50, scale: 1, tone }))
  return getSpots(days, places)
}

test('chỗ đậu: hoa, nụ, lá, mầm, rồi mới tới đất', () => {
  const spots = makeSpots(['leaf', 'flower', 'bud', 'sprout', 'future'])
  const taken = []
  const order = []
  for (let index = 0; index < 5; index++) {
    const spot = getFreeSpots('bee', spots, taken)[0]
    order.push(spot.type)
    taken.push(spot.key)
  }
  assert.deepEqual(order, ['flower', 'bud', 'leaf', 'sprout', 'ground'])
})

test('chỗ đậu khi chưa có bông hoa nào', () => {
  const firstDay = makeSpots(['sprout', 'future', 'future', 'future'])
  const butterfly = getFreeSpots('butterfly', firstDay, [])[0]
  assert.equal(butterfly.type, 'sprout')
  const bee = getFreeSpots('bee', firstDay, [butterfly.key])
  assert.deepEqual(bee.map((spot) => spot.type), ['ground', 'ground', 'ground'])
  assert.equal(getFreeSpots('bird', firstDay, [butterfly.key, bee[0].key]).length, 2) // không chung chỗ với ong
})

test('không còn chỗ nào thì trả về danh sách trống, không lỗi', () => {
  assert.deepEqual(getFreeSpots('butterfly', [], []), [])
  assert.deepEqual(getFreeSpots('bird', makeSpots(['flower', 'flower'], 3), []), []) // hàng gần không có chỗ trên đất
})

test('chim chỉ đậu trên đất, giữa hai ngày cùng hàng', () => {
  const spots = getFreeSpots('bird', makeSpots(['flower', 'empty', 'flower']), [])
  assert.deepEqual(spots.map(({ x, y }) => [x, y]), [[50, 50], [150, 50]])
})
