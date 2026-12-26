// Kiểm tra bouquet.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arrangeStems, getInvitedMonth, getOpenDay, getStems, isBouquetOpen, pickMiniStems } from './bouquet.js'
import { listDays, toDay } from './dates.js'
import { getMonthDays } from './garden.js'

const VUI = { id: 'vui', name: 'Vui', position: 1 }
const hanoi = (text) => toDay(new Date(`${text}+07:00`))

// Tháng 12 có bài ở count ngày đầu tiên.
function getDecember(count) {
  const entries = listDays('2026-12')
    .slice(0, count)
    .map((day) => ({ entry_date: day, published_at: `${day}T05:00:00Z`, mood: VUI }))
  return getMonthDays('2026-12', '2027-01-02', entries, [])
}

test('bó hoa có đủ mọi ngày đã viết, mỗi ngày một cành', () => {
  for (const count of [0, 1, 10, 31]) {
    const stems = getStems(getDecember(count))
    assert.deepEqual(stems.map((item) => item.day), listDays('2026-12').slice(0, count))
  }
})

test('nụ và cây lá cũng là cành, đất trống thì không', () => {
  const states = ['flower', 'empty', 'bud', 'leaf', 'sprout', 'future']
  assert.deepEqual(getStems(states.map((state) => ({ state }))).map((item) => item.state), ['flower', 'bud', 'leaf'])
})

test('xếp cành: đủ số cành, không trùng chỗ, cân hai bên', () => {
  for (let count = 0; count <= 31; count++) {
    const places = arrangeStems(count)
    assert.equal(places.length, count)
    assert.equal(new Set(places.map(({ length, angle }) => `${length} ${angle.toFixed(3)}`)).size, count)
    assert.ok(Math.abs(places.reduce((sum, { angle }) => sum + angle, 0)) < 0.001)
  }
})

test('tháng hết lúc 00:00 giờ Hà Nội', () => {
  assert.equal(isBouquetOpen('2026-11', hanoi('2026-11-30T23:59:59')), false)
  assert.equal(isBouquetOpen('2026-11', hanoi('2026-12-01T00:00:00')), true)
})

test('tháng 12 sang tháng 1', () => {
  assert.equal(getOpenDay('2026-12'), '2027-01-01')
  assert.equal(isBouquetOpen('2026-12', hanoi('2026-12-31T23:59:59')), false)
  assert.equal(isBouquetOpen('2026-12', hanoi('2027-01-01T00:00:00')), true)
  assert.equal(getInvitedMonth('2027-01-01'), '2026-12')
})

test('thẻ mời chỉ có vào ngày 1, 2, 3', () => {
  const months = ['01', '02', '03', '04', '31'].map((date) => getInvitedMonth(`2026-12-${date}`))
  assert.deepEqual(months, ['2026-11', '2026-11', '2026-11', null, null])
  assert.equal(getInvitedMonth(hanoi('2026-12-03T23:59:59')), '2026-11')
  assert.equal(getInvitedMonth(hanoi('2026-12-04T00:00:00')), null)
})

test('pickMiniStems: chọn tối đa 14 cành rải đều trong tháng', () => {
  const ten = getStems(getDecember(10))
  assert.equal(pickMiniStems(ten).length, 10)
  const full = getStems(getDecember(31))
  const picked = pickMiniStems(full, 14)
  assert.equal(picked.length, 14)
  assert.equal(picked[0].day, '2026-12-01')
  assert.equal(picked.at(-1).day, '2026-12-31')
  assert.equal(new Set(picked.map((item) => item.day)).size, 14)
})
