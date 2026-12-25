// Kiểm tra dates.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatLongDate, getGreeting, getHanoiParts, getScene, getTestOffset } from './dates.js'

// Tạo thời điểm từ giờ Hà Nội. "+07:00" là múi giờ Hà Nội, nên không phụ thuộc giờ của máy.
function hanoi(time, day = '2026-12-25') {
  return new Date(`${day}T${time}:00+07:00`)
}

const cases = [
  ['00:00', 'toi', 'Chào buổi tối'],
  ['04:59', 'toi', 'Chào buổi tối'],
  ['05:00', 'sang', 'Chào buổi sáng'],
  ['10:59', 'sang', 'Chào buổi sáng'],
  ['11:00', 'trua', 'Chào buổi trưa'],
  ['12:59', 'trua', 'Chào buổi trưa'],
  ['13:00', 'trua', 'Chào buổi chiều'],
  ['15:59', 'trua', 'Chào buổi chiều'],
  ['16:00', 'hoang-hon', 'Chào buổi chiều'],
  ['18:29', 'hoang-hon', 'Chào buổi chiều'],
  ['18:30', 'toi', 'Chào buổi tối'],
  ['23:59', 'toi', 'Chào buổi tối'],
]

for (const [time, scene, greeting] of cases) {
  test(`${time} là cảnh ${scene}, ${greeting}`, () => {
    assert.equal(getScene(hanoi(time)), scene)
    assert.equal(getGreeting(hanoi(time)), greeting)
  })
}

test('giờ và ngày lấy theo Hà Nội, nửa đêm là 0 giờ', () => {
  assert.deepEqual(getHanoiParts(hanoi('00:00')), {
    year: 2026, month: 12, day: 25, hour: 0, minute: 0, second: 0,
  })
})

test('23:59 và 00:01 thuộc hai ngày khác nhau', () => {
  assert.equal(formatLongDate(hanoi('23:59')), 'Thứ Sáu, 25 tháng 12, 2026')
  assert.equal(formatLongDate(hanoi('00:01', '2026-12-26')), 'Thứ Bảy, 26 tháng 12, 2026')
  assert.equal(formatLongDate(hanoi('00:01', '2027-01-01')), 'Thứ Sáu, 1 tháng 1, 2027')
  assert.equal(formatLongDate(hanoi('12:00', '2026-12-27')), 'Chủ Nhật, 27 tháng 12, 2026')
})

test('?gio= đổi được giờ, giá trị sai thì bỏ qua', () => {
  const now = new Date('2026-12-25T09:15:42+07:00')
  const shifted = new Date(now.getTime() + getTestOffset('?gio=18:29', now))
  const { hour, minute, second } = getHanoiParts(shifted)
  assert.deepEqual([hour, minute, second], [18, 29, 0])

  for (const search of ['', '?gio=', '?gio=25:00', '?gio=18:60', '?gio=abc', '?gio=18']) {
    assert.equal(getTestOffset(search, now), 0)
  }
})
