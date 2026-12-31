// Kiểm tra dates.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  addDays, addMonths, clampDay, countDays, getEntryRange, getOpenDayRange, formatFullDay, formatWeekdayName, getAnswerDays, getQuestionPosition, isAllowedOpenDay,
  formatDayLabel, formatLongDate, formatMonth, formatShortDay, formatTime, formatWeekday, fromDay, getDaysLeft, getGreeting,
  getDaysInMonth, getDayOfYear, getFirstWeekday, getHanoiParts, getLookbackDays, getScene, isAllowedDay, isMonth, isOnTime, listDays, listMonths,
  nextMonth, previousMonth, toDay,
} from './dates.js'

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

test('toDay lấy ngày theo Hà Nội, dù ở nơi khác vẫn là hôm trước', () => {
  assert.equal(toDay(hanoi('23:59')), '2026-12-25')
  assert.equal(toDay(hanoi('00:01', '2026-12-26')), '2026-12-26')
  assert.equal(toDay(new Date('2026-12-25T17:00:00Z')), '2026-12-26')
  assert.equal(toDay(fromDay('2026-01-05')), '2026-01-05')
  assert.equal(toDay(fromDay('1950-01-05')), '1950-01-05')
})

test('không chọn được ngày mai và ngày sai', () => {
  assert.equal(isAllowedDay('2026-12-25', '2026-12-25'), true)
  assert.equal(isAllowedDay('2020-01-01', '2026-12-25'), true)
  for (const day of ['2026-12-26', '2027-01-01', '0002-12-25', '', '25/12/2026']) {
    assert.equal(isAllowedDay(day, '2026-12-25'), false)
  }
})

test('đúng ngày và viết bù, tính theo giờ Hà Nội', () => {
  assert.equal(isOnTime('2026-12-25T16:59:00Z', '2026-12-25'), true) // 23:59 ở Hà Nội
  assert.equal(isOnTime('2026-12-25T17:01:00Z', '2026-12-25'), false) // 00:01 hôm sau
  assert.equal(isOnTime('2026-12-25T17:01:00Z', '2026-12-26'), true)
})

test('chữ hiển thị của ngày, thứ và giờ', () => {
  assert.equal(formatShortDay('2026-12-05'), '5/12')
  assert.equal(formatDayLabel('2026-12-25', '2026-12-25'), 'Hôm nay, 25/12')
  assert.equal(formatDayLabel('2026-12-24', '2026-12-25'), '24/12')
  assert.equal(formatDayLabel('2025-12-24', '2026-12-25'), '24/12/2025')
  assert.equal(formatWeekday('2026-12-24'), 'T5')
  assert.equal(formatWeekday('2026-12-27'), 'CN')
  assert.equal(formatTime(hanoi('08:02')), '08:02')
})

test('tháng: tên, tháng sau, danh sách từ cũ nhất đến nay', () => {
  assert.equal(formatMonth('2026-02'), 'Tháng 2, 2026')
  assert.equal(nextMonth('2026-12'), '2027-01')
  assert.equal(nextMonth('2026-08'), '2026-09')
  assert.deepEqual(listMonths('2025-11-30', '2026-02-01'), ['2026-02', '2026-01', '2025-12', '2025-11'])
  assert.deepEqual(listMonths('2026-12-25', '2026-12-25'), ['2026-12'])
  assert.equal(isMonth('2026-12'), true)
  assert.equal(isMonth('2026-13'), false)
})

test('bài đã xóa còn được giữ mấy ngày', () => {
  const now = hanoi('10:00')
  assert.equal(getDaysLeft('2026-12-25T10:00:00+07:00', now), 30)
  assert.equal(getDaysLeft('2026-12-25T10:01:00+07:00', now), 30) // đồng hồ máy chậm hơn máy chủ
  assert.equal(getDaysLeft('2026-12-24T09:00:00+07:00', now), 29)
  assert.equal(getDaysLeft('2026-11-26T09:00:00+07:00', now), 1)
  assert.equal(getDaysLeft('2026-11-20T09:00:00+07:00', now), 0)
})

test('cộng ngày qua tháng, qua năm và qua ngày 29/02', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2027-01-01', -3), '2026-12-29')
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
  assert.equal(countDays('2026-12-25', '2027-01-01'), 7)
  assert.deepEqual(getAnswerDays('2027-01-02'), ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
})

test('cộng tháng: không có ngày đó thì lấy ngày cuối tháng', () => {
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28')
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29') // năm nhuận
  assert.equal(addMonths('2026-12-25', 1), '2027-01-25')
  assert.equal(addMonths('2026-08-31', 6), '2027-02-28')
  assert.equal(addMonths('2028-02-29', 12), '2029-02-28')
  assert.equal(addMonths('2026-12-31', 12), '2027-12-31')
})

test('số câu theo ngày', () => {
  const start = '2026-12-21'
  assert.equal(getQuestionPosition(start, start), 1)
  assert.equal(getQuestionPosition('2026-12-25', start), 5)
  assert.equal(getQuestionPosition(addDays(start, 364), start), 365)
  assert.equal(getQuestionPosition(addDays(start, 365), start), 1)
  assert.equal(getQuestionPosition('2026-12-20', start), 365)
  assert.equal(getQuestionPosition(addDays(start, -366), start), 365)
})

test('ngày mở thư phải từ ngày mai', () => {
  assert.equal(isAllowedOpenDay('2026-12-25', '2026-12-25'), false)
  assert.equal(isAllowedOpenDay('2026-12-26', '2026-12-25'), true)
  assert.equal(isAllowedOpenDay('20260-12-26', '2026-12-25'), false)
  assert.equal(isAllowedOpenDay(null, '2026-12-25'), false)
})

test('viết ngày đầy đủ và tên thứ', () => {
  assert.equal(formatFullDay('2027-01-05'), '05/01/2027')
  assert.equal(formatWeekdayName('2026-12-25'), 'Thứ Sáu')
  assert.equal(formatWeekdayName('2026-12-27'), 'Chủ Nhật')
})

test('lịch của một tháng', () => {
  assert.equal(getDaysInMonth('2026-12'), 31)
  assert.equal(getDaysInMonth('2026-11'), 30)
  assert.equal(getDaysInMonth('2027-02'), 28)
  assert.equal(getDaysInMonth('2028-02'), 29)
  assert.equal(listDays('2028-02').at(-1), '2028-02-29')
  assert.equal(getFirstWeekday('2026-12'), 1) // thứ Ba
  assert.equal(getFirstWeekday('2027-02'), 0) // thứ Hai
  assert.equal(getFirstWeekday('2026-11'), 6) // Chủ Nhật
  assert.equal(previousMonth('2027-01'), '2026-12')
  assert.equal(previousMonth('2026-12'), '2026-11')
})

test('ngày không có thật thì không chọn được', () => {
  assert.equal(isAllowedDay('2026-02-31', '2026-12-25'), false)
  assert.equal(isAllowedDay('2026-02-29', '2026-12-25'), false)
  assert.equal(isAllowedDay('2024-02-29', '2026-12-25'), true)
  assert.equal(isAllowedDay('2026-13-01', '2026-12-25'), false)
  assert.equal(isAllowedDay('2026-12-00', '2026-12-25'), false)
})

// Số hàng của lưới tháng: các ô trống trước ngày 1 cộng số ngày, chia cho 7.
const countRows = (month) => Math.ceil((getFirstWeekday(month) + listDays(month).length) / 7)

test('lưới tháng: 6 hàng, 5 hàng, 4 hàng và tháng 2 năm nhuận', () => {
  assert.equal(getFirstWeekday('2026-08'), 5) // 01/08/2026 là thứ Bảy
  assert.equal(countRows('2026-08'), 6)
  assert.equal(countRows('2026-12'), 5)
  assert.equal(countRows('2027-02'), 4) // 28 ngày, bắt đầu đúng thứ Hai
  assert.equal(listDays('2028-02').at(-1), '2028-02-29')
  assert.equal(listDays('2100-02').at(-1), '2100-02-28') // 2100 không phải năm nhuận
})

test('khoảng ngày chọn được ở lịch', () => {
  assert.deepEqual(getEntryRange('2026-12-25'), { min: '1900-01-01', max: '2026-12-25' })
  assert.deepEqual(getOpenDayRange('2026-12-31'), { min: '2027-01-01', max: '2126-12-31' })
  assert.deepEqual(getOpenDayRange('2028-02-29'), { min: '2028-03-01', max: '2128-02-29' })

  const range = getOpenDayRange('2026-12-25')
  assert.equal(clampDay('2020-01-01', range), '2026-12-26')
  assert.equal(clampDay('2300-01-01', range), '2126-12-25')
  assert.equal(clampDay('2027-06-25', range), '2027-06-25')
})

test('getLookbackDays: ngày 31, ngày 29/2, tháng 1, năm nhuận', () => {
  assert.deepEqual(getLookbackDays('2026-12-26'), { yearAgo: '2025-12-26', monthAgo: '2026-11-26' })
  assert.deepEqual(getLookbackDays('2026-03-31'), { yearAgo: '2025-03-31', monthAgo: null })
  assert.deepEqual(getLookbackDays('2026-05-31'), { yearAgo: '2025-05-31', monthAgo: null })
  assert.deepEqual(getLookbackDays('2026-01-15'), { yearAgo: '2025-01-15', monthAgo: '2025-12-15' })
  assert.deepEqual(getLookbackDays('2026-01-31'), { yearAgo: '2025-01-31', monthAgo: '2025-12-31' })
  assert.deepEqual(getLookbackDays('2024-02-29'), { yearAgo: null, monthAgo: '2024-01-29' })
  assert.deepEqual(getLookbackDays('2025-02-28'), { yearAgo: '2024-02-28', monthAgo: '2025-01-28' })
  assert.deepEqual(getLookbackDays('2026-03-29'), { yearAgo: '2025-03-29', monthAgo: null })
  assert.deepEqual(getLookbackDays('2024-03-29'), { yearAgo: '2023-03-29', monthAgo: '2024-02-29' })
})

test('getDayOfYear: ngày đầu năm, cuối năm và năm nhuận', () => {
  assert.equal(getDayOfYear('2026-01-01'), 1)
  assert.equal(getDayOfYear('2026-12-31'), 365)
  assert.equal(getDayOfYear('2028-03-01'), 61)
  assert.equal(getDayOfYear('2028-12-31'), 366)
})
