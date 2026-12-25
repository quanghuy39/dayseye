// Kiểm tra garden.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays } from './dates.js'
import { countMoods, countWrittenDays, getDayLabel, getLongestStreak, getMonthDays, getStreak } from './garden.js'

const TODAY = '2026-12-25'
const VUI = { id: 'vui', name: 'Vui', position: 1 }
const BUON = { id: 'buon', name: 'Buồn', position: 4 }

// Bài của ngày day, hoàn thành lúc time (giờ Hà Nội) của ngày doneDay.
const entry = (day, time, mood, doneDay = day) => ({
  entry_date: day,
  published_at: new Date(`${doneDay}T${time}:00+07:00`).toISOString(),
  mood,
})
const answer = (day) => ({ question_date: day, answered_at: `${day}T05:00:00Z` })
const range = (from, count) => Array.from({ length: count }, (_, index) => addDays(from, index))

function getDay(day, entries = [], answers = []) {
  return getMonthDays(day.slice(0, 7), TODAY, entries, answers).find((item) => item.day === day)
}

test('6 trạng thái của ngày', () => {
  const day = '2026-12-20'
  assert.equal(getDay(day, [entry(day, '08:00', VUI)]).state, 'flower')
  assert.equal(getDay(day, [entry(day, '08:00', VUI, '2026-12-22')]).state, 'bud')
  assert.equal(getDay(day, [entry(day, '08:00', null)]).state, 'leaf')
  assert.equal(getDay(day, [], [answer(day)]).state, 'leaf')
  assert.equal(getDay(day).state, 'empty')
  assert.equal(getDay(TODAY).state, 'sprout')
  assert.equal(getDay('2026-12-26').state, 'future')
  assert.equal(getDay(TODAY, [], [answer(TODAY)]).state, 'leaf')
})

test('nhiều bài một ngày: bài đúng ngày trước, rồi bài xong sau cùng có cảm xúc', () => {
  const day = '2026-12-20'
  const morning = entry(day, '08:00', VUI)
  const evening = entry(day, '20:00', BUON)
  const noMood = entry(day, '22:00', null)
  const late = entry(day, '09:00', BUON, '2026-12-23')
  const lateNoMood = entry(day, '09:00', null, '2026-12-24')

  assert.equal(getDay(day, [morning, evening]).mood, BUON)
  assert.equal(getDay(day, [evening, morning]).mood, BUON) // không phụ thuộc thứ tự nhận được
  assert.equal(getDay(day, [morning, noMood]).mood, VUI)
  assert.equal(getDay(day, [morning, late]).state, 'flower')
  assert.equal(getDay(day, [morning, late]).mood, VUI)
  assert.equal(getDay(day, [late, lateNoMood]).state, 'bud')
  assert.equal(getDay(day, [noMood, late]).state, 'bud') // bài đúng ngày không có cảm xúc thì dùng bài viết bù
})

test('viết bù và trả lời đúng ngày: mọc nụ, vẫn cộng chuỗi', () => {
  const day = '2026-12-24'
  assert.equal(getDay(day, [entry(day, '08:00', VUI, TODAY)], [answer(day)]).state, 'bud')
  assert.equal(getStreak([day], TODAY), 1) // database đưa ngày này vào danh sách đúng ngày nhờ câu trả lời
})

test('cảm xúc đã ẩn: hoa cũ vẫn còn', () => {
  const day = '2026-12-20'
  assert.equal(getDay(day, [entry(day, '08:00', { ...VUI, is_hidden: true })]).state, 'flower')
})

test('23:59 và 00:01 giờ Hà Nội là hai ngày', () => {
  assert.equal(getDay('2026-12-20', [entry('2026-12-20', '23:59', VUI)]).state, 'flower')
  assert.equal(getDay('2026-12-20', [entry('2026-12-20', '00:01', VUI, '2026-12-21')]).state, 'bud')
})

test('chuỗi hiện tại', () => {
  assert.equal(getStreak(['2026-12-23', '2026-12-24'], TODAY), 2) // hôm nay chưa viết, chuỗi hôm qua vẫn còn
  assert.equal(getStreak(['2026-12-23', '2026-12-24', TODAY], TODAY), 3)
  assert.equal(getStreak(['2026-12-22', '2026-12-23'], TODAY), 0) // hôm qua không viết
  assert.equal(getStreak(['2026-12-22', '2026-12-23', TODAY], TODAY), 1)
  assert.equal(getStreak([], TODAY), 0)
})

test('ngày chỉ viết bù làm ngắt chuỗi', () => {
  const onTime = ['2026-12-21', '2026-12-22', '2026-12-24', TODAY] // 23/12 viết bù nên không có ở đây
  assert.equal(getStreak(onTime, TODAY), 2)
  assert.equal(getLongestStreak(onTime), 2)
})

test('chuỗi qua cuối tháng, cuối năm, tháng 2', () => {
  assert.equal(getStreak(range('2026-11-29', 4), '2026-12-02'), 4)
  assert.equal(getStreak(range('2026-12-30', 4), '2027-01-02'), 4)
  assert.equal(getStreak(['2027-02-27', '2027-02-28', '2027-03-01'], '2027-03-01'), 3)
  assert.equal(getStreak(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01'), 3)
  assert.equal(getStreak(['2028-02-28', '2028-03-01'], '2028-03-01'), 1) // bỏ lỡ 29/02
  assert.equal(getLongestStreak(range('2028-02-27', 5)), 5)
})

test('hơn 1.000 ngày', () => {
  const days = [...range('2022-01-01', 400), ...range('2023-06-01', 1291)]
  assert.equal(days.at(-1), '2026-12-12')
  assert.equal(getLongestStreak(days), 1291)
  assert.equal(getStreak(days, '2026-12-13'), 1291)
  assert.equal(countWrittenDays(days, '2026-12'), 12)
})

test('chuỗi dài nhất khi chưa viết và khi có một ngày', () => {
  assert.equal(getLongestStreak([]), 0)
  assert.equal(getLongestStreak([TODAY]), 1)
})

test('đếm cảm xúc theo ngày, không theo bài', () => {
  const entries = [
    entry('2026-12-01', '08:00', BUON),
    entry('2026-12-01', '09:00', BUON),
    entry('2026-12-02', '08:00', VUI),
    entry('2026-12-03', '08:00', VUI, '2026-12-05'),
    entry('2026-12-04', '08:00', null),
  ]
  const counts = countMoods(getMonthDays('2026-12', TODAY, entries, []))
  assert.deepEqual(counts.map(({ mood, count }) => [mood.name, count]), [['Vui', 2], ['Buồn', 1]])
})

test('câu cho trình đọc màn hình', () => {
  assert.equal(getDayLabel({ day: '2026-12-21', state: 'flower', mood: VUI }), '21 tháng 12, đã viết, Vui')
  assert.equal(getDayLabel({ day: '2026-12-07', state: 'empty' }), '7 tháng 12, chưa viết gì')
})
