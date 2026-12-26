// Kiểm tra guests.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays } from './dates.js'
import { getLongestStreak, getStreak } from './garden.js'
import { getFreeSpots, getGuests, getSpots, pickVisibleGuests } from './guests.js'

const TODAY = '2026-12-25'
const range = (from, count) => Array.from({ length: count }, (_, index) => addDays(from, index))

test('số khách theo chuỗi dài nhất (đủ 5 mốc 3, 7, 14, 30, 60)', () => {
  assert.deepEqual(getGuests(0), [])
  assert.deepEqual(getGuests(2), [])
  assert.deepEqual(getGuests(3), ['butterfly'])
  assert.deepEqual(getGuests(6), ['butterfly'])
  assert.deepEqual(getGuests(7), ['butterfly', 'bee'])
  assert.deepEqual(getGuests(13), ['butterfly', 'bee'])
  assert.deepEqual(getGuests(14), ['butterfly', 'bee', 'snail'])
  assert.deepEqual(getGuests(29), ['butterfly', 'bee', 'snail'])
  assert.deepEqual(getGuests(30), ['butterfly', 'bee', 'snail', 'bird'])
  assert.deepEqual(getGuests(59), ['butterfly', 'bee', 'snail', 'bird'])
  assert.deepEqual(getGuests(60), ['butterfly', 'bee', 'snail', 'bird', 'rabbit'])
})

test('đứt chuỗi: khách vẫn ở lại', () => {
  const days = range('2026-12-01', 14)
  assert.equal(getStreak(days, TODAY), 0)
  assert.deepEqual(getGuests(getLongestStreak(days)), ['butterfly', 'bee', 'snail'])
})

test('pickVisibleGuests: desktop đủ con đang bật, điện thoại tối đa 3 con (mới nhất + 2 con theo ngày)', () => {
  const rows = [
    { kind: 'butterfly', unlocked_at: '2026-12-01T00:00:00Z', is_shown: true },
    { kind: 'bee', unlocked_at: '2026-12-02T00:00:00Z', is_shown: true },
    { kind: 'snail', unlocked_at: '2026-12-03T00:00:00Z', is_shown: true },
    { kind: 'bird', unlocked_at: '2026-12-04T00:00:00Z', is_shown: true },
    { kind: 'rabbit', unlocked_at: '2026-12-05T00:00:00Z', is_shown: true },
  ]
  assert.equal(pickVisibleGuests(rows, { isPhone: false, today: TODAY }).length, 5)
  assert.deepEqual(pickVisibleGuests(rows.slice(0, 3), { isPhone: true, today: TODAY }), ['butterfly', 'bee', 'snail'])

  const phoneToday = pickVisibleGuests(rows, { isPhone: true, today: TODAY })
  assert.equal(phoneToday.length, 3)
  assert.equal(phoneToday[0], 'rabbit') // con mới mở nhất luôn đứng đầu
  assert.deepEqual(pickVisibleGuests(rows, { isPhone: true, today: TODAY }), phoneToday) // ổn định trong ngày

  const phoneNextDay = pickVisibleGuests(rows, { isPhone: true, today: '2026-12-26' })
  assert.equal(phoneNextDay[0], 'rabbit')
  assert.notDeepEqual(phoneNextDay, phoneToday) // sang ngày mới đổi con

  const withHidden = rows.map((row) => (row.kind === 'rabbit' ? { ...row, is_shown: false } : row))
  assert.equal(pickVisibleGuests(withHidden, { isPhone: false, today: TODAY }).includes('rabbit'), false)
  assert.equal(pickVisibleGuests(withHidden, { isPhone: true, today: TODAY })[0], 'bird')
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

test('chim, ốc sên, thỏ chỉ ở trên đất', () => {
  const spots = makeSpots(['flower', 'empty', 'flower'])
  for (const kind of ['bird', 'snail', 'rabbit']) {
    const free = getFreeSpots(kind, spots, [])
    assert.deepEqual(free.map(({ x, y }) => [x, y]), [[50, 50], [150, 50]])
  }
})

test('không còn chỗ nào thì trả về danh sách trống, không lỗi', () => {
  assert.deepEqual(getFreeSpots('butterfly', [], []), [])
  assert.deepEqual(getFreeSpots('bird', makeSpots(['flower', 'flower'], 3), []), [])
})
