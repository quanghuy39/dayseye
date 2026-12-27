// Kiểm tra garden.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays } from './dates.js'
import {
  countMoods,
  countWrittenDays,
  getDayLabel,
  getFirstOnTimeDay,
  getLongestStreak,
  getMonthDays,
  getRemainingWaters,
  getRescueInfo,
  getStreak,
  getStreakDays,
  getWateredDays,
  getWaterInfo,
} from './garden.js'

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
  assert.equal(
    getDayLabel({ day: '2026-12-24', state: 'empty', canWater: true }),
    '24 tháng 12, chưa viết gì, còn tưới được để nối lại chuỗi',
  )
})

const late = (day, doneDay, time = '10:00') => ({
  day,
  done_at: new Date(`${doneDay}T${time}:00+07:00`).toISOString(),
})

test('tưới cây: bù ở D+1 và D+3 được tưới, D+4 thì không', () => {
  const onTime = ['2026-12-01', '2026-12-05', '2026-12-10']
  const lateDays = [
    late('2026-12-02', '2026-12-03'), // D+1
    late('2026-12-06', '2026-12-09'), // D+3
    late('2026-12-11', '2026-12-15'), // D+4: quá hạn
  ]
  assert.deepEqual(getWateredDays(onTime, lateDays), ['2026-12-02', '2026-12-06'])
})

test('tưới cây: ngày thứ 3 trong tháng không được tưới, done_at sớm hơn được chọn trước', () => {
  const onTime = ['2026-12-01']
  const lateDays = [
    late('2026-12-05', '2026-12-06', '15:00'),
    late('2026-12-08', '2026-12-09', '09:00'),
    late('2026-12-12', '2026-12-13', '08:00'), // đến sau 08/12 nhưng done_at là 13/12
    late('2026-12-03', '2026-12-04', '12:00'), // done_at sớm nhất thứ 2
  ]
  // Sắp theo done_at: 03/12 (04/12), 05/12 (06/12), 08/12 (09/12), 12/12 (13/12)
  assert.deepEqual(getWateredDays(onTime, lateDays), ['2026-12-03', '2026-12-05'])
  assert.equal(getRemainingWaters('2026-12', getWateredDays(onTime, lateDays)), 0)
})

test('tưới cây: lỡ ngày 31 rồi bù ngày 1 tháng sau vẫn tính vào lượt tháng của ngày 31', () => {
  const onTime = ['2026-10-01', '2026-10-30', '2026-11-01']
  const lateDays = [
    late('2026-10-10', '2026-10-11'),
    late('2026-10-20', '2026-10-21'),
    late('2026-10-31', '2026-11-01'), // bù ở tháng 11 nhưng thuộc tháng 10 (đã hết 2 lượt)
  ]
  assert.deepEqual(getWateredDays(onTime, lateDays), ['2026-10-10', '2026-10-20'])
  assert.equal(getRemainingWaters('2026-11', getWateredDays(onTime, lateDays)), 2)
})

test('tưới cây: ngày trước ngày đúng ngày đầu tiên không được tưới', () => {
  const onTime = ['2026-12-10']
  const lateDays = [late('2026-12-09', '2026-12-10'), late('2026-12-08', '2026-12-10')]
  assert.deepEqual(getWateredDays(onTime, lateDays), [])
  assert.deepEqual(getWateredDays([], lateDays), [])
})

test('tưới cây: hai ngày lỡ liền nhau, xóa bài bù trả lại lượt', () => {
  const onTime = ['2026-12-20', '2026-12-21', '2026-12-24', '2026-12-25']
  const lateBoth = [late('2026-12-22', '2026-12-23', '09:00'), late('2026-12-23', '2026-12-24', '09:00')]
  const streakDays = getStreakDays(onTime, lateBoth)
  assert.equal(getStreak(streakDays, '2026-12-25'), 6)
  assert.equal(getRemainingWaters('2026-12', getWateredDays(onTime, lateBoth)), 0)

  // Xóa bài bù ngày 22 -> trả lại 1 lượt, chuỗi chỉ còn 23, 24, 25 = 3 ngày
  const afterDelete = [late('2026-12-23', '2026-12-24', '09:00')]
  assert.equal(getRemainingWaters('2026-12', getWateredDays(onTime, afterDelete)), 1)
  assert.equal(getStreak(getStreakDays(onTime, afterDelete), '2026-12-25'), 3)
})

test('getWaterInfo: biết khi nào nối được chuỗi và khi nào còn ngày khác bị lỡ', () => {
  const onTime = ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-24', '2026-12-25']
  const infoConnect = getWaterInfo('2026-12-23', '2026-12-25', {
    writtenDays: onTime, onTimeDays: onTime, wateredDays: [], streakDays: onTime,
  })
  assert.equal(infoConnect.canWater, true)
  assert.equal(infoConnect.connectsStreak, true)
  assert.equal(infoConnect.nextStreak, 6)
  assert.equal(infoConnect.deadline, '2026-12-26')
  assert.equal(infoConnect.remaining, 2)

  // Lỡ cả 22 và 23, hỏi ngày 22 thì chưa nối được vào chuỗi hiện tại (24, 25)
  const onTimeGap = ['2026-12-20', '2026-12-21', '2026-12-24', '2026-12-25']
  const infoGap = getWaterInfo('2026-12-22', '2026-12-25', {
    writtenDays: onTimeGap, onTimeDays: onTimeGap, wateredDays: [], streakDays: onTimeGap,
  })
  assert.equal(infoGap.canWater, true)
  assert.equal(infoGap.connectsStreak, false)
})

test('bình tưới hòa hôi: cứu 1 ngày, cứu 2 ngày rời nhau, trước ngày đúng ngày đầu tiên', () => {
  // Cứu 1 ngày để nối chuỗi tới hôm nay
  const onTime1 = ['2026-12-20', '2026-12-21', '2026-12-23', '2026-12-24', TODAY]
  const saved1 = ['2026-12-22']
  assert.equal(getStreak(getStreakDays(onTime1, [], saved1), TODAY), 6)
  assert.equal(getLongestStreak(getStreakDays(onTime1, [], saved1)), 6)

  // Cứu 2 ngày rời nhau
  const onTime2 = ['2026-12-18', '2026-12-20', '2026-12-21', '2026-12-23', '2026-12-24']
  const saved2 = ['2026-12-19', '2026-12-22']
  assert.equal(getStreak(getStreakDays(onTime2, [], saved2), TODAY), 7) // hôm nay chưa viết vẫn giữ chuỗi 7
  assert.equal(getLongestStreak(getStreakDays(onTime2, [], saved2)), 7)

  // Ngày cứu nằm trước ngày đúng ngày đầu tiên không được cộng vào chuỗi
  assert.deepEqual(getStreakDays(['2026-12-20'], [], ['2026-12-19']), ['2026-12-20'])
  assert.deepEqual(getStreakDays([], [], ['2026-12-19']), [])
})

test('bình tưới hòa hôi: ngày cứu rồi viết bù không chiếm lượt tưới miễn phí', () => {
  const onTime = ['2026-12-01', '2026-12-10']
  const lateDays = [
    late('2026-12-02', '2026-12-03'),
    late('2026-12-05', '2026-12-06'),
    late('2026-12-08', '2026-12-09'),
  ]
  const saved = ['2026-12-02']
  const watered = getWateredDays(onTime, lateDays, saved)
  assert.deepEqual(watered, ['2026-12-05', '2026-12-08'])
  assert.equal(getRemainingWaters('2026-12', watered), 0)
  // Cả 3 ngày đều có mặt trong streakDays (1 rescued + 2 watered)
  assert.deepEqual(getStreakDays(onTime, lateDays, saved), [
    '2026-12-01',
    '2026-12-02',
    '2026-12-05',
    '2026-12-08',
    '2026-12-10',
  ])
})

test('bình tưới hòa hôi: getRescueInfo qua tháng, qua năm và hôm nay chưa viết', () => {
  // Hôm nay chưa viết không bị tính là missingDays
  const onTime = ['2026-12-22', '2026-12-24']
  const infoTodayBlank = getRescueInfo('2026-12-23', TODAY, { onTimeDays: onTime, streakDays: onTime, savedDays: [] })
  assert.equal(infoTodayBlank.canRescue, true)
  assert.equal(infoTodayBlank.missingDays, 0)
  assert.equal(infoTodayBlank.nextStreak, 3)

  // Qua năm: hôm nay là 2027-01-02, lỡ 2026-12-30 và 2026-12-31
  const crossYearOnTime = ['2026-12-29', '2027-01-01']
  const infoCrossYear = getRescueInfo('2026-12-30', '2027-01-02', {
    onTimeDays: crossYearOnTime,
    streakDays: crossYearOnTime,
    savedDays: [],
  })
  assert.equal(infoCrossYear.canRescue, true)
  assert.equal(infoCrossYear.missingDays, 1) // chỉ 2026-12-31, không tính 2027-01-02
  const infoCrossYear2 = getRescueInfo('2026-12-31', '2027-01-02', {
    onTimeDays: crossYearOnTime,
    streakDays: ['2026-12-29', '2026-12-30', '2027-01-01'],
    savedDays: ['2026-12-30'],
  })
  assert.equal(infoCrossYear2.missingDays, 0)
  assert.equal(infoCrossYear2.nextStreak, 4)

  // Ngoài 30 ngày thì không cứu được; đúng ngày thứ 30 thì cứu được
  assert.equal(getRescueInfo('2026-11-25', TODAY, { onTimeDays: ['2026-11-01'], streakDays: ['2026-11-01'] }).canRescue, true)
  assert.equal(getRescueInfo('2026-11-24', TODAY, { onTimeDays: ['2026-11-01'], streakDays: ['2026-11-01'] }).canRescue, false)
  // Hôm nay không cứu được
  assert.equal(getRescueInfo(TODAY, TODAY, { onTimeDays: ['2026-12-01'], streakDays: ['2026-12-01'] }).canRescue, false)
})

test('bình tưới hòa hôi: trạng thái saved và nhãn trình đọc màn hình', () => {
  const day = '2026-12-20'
  assert.equal(getMonthDays('2026-12', TODAY, [], [], [day]).find((d) => d.day === day).state, 'saved')
  assert.equal(
    getMonthDays('2026-12', TODAY, [entry(day, '09:00', VUI, TODAY)], [], [day]).find((d) => d.day === day).state,
    'bud',
  )
  assert.equal(
    getMonthDays('2026-12', TODAY, [], [answer(day)], [day]).find((d) => d.day === day).state,
    'leaf',
  )
  assert.equal(getDayLabel({ day, state: 'saved' }), '20 tháng 12, đã cứu bằng bình tưới')
})

test('getFirstOnTimeDay: tìm ngày đúng ngày đầu tiên', () => {
  assert.equal(getFirstOnTimeDay([]), null)
  assert.equal(getFirstOnTimeDay(null), null)
  assert.equal(getFirstOnTimeDay(undefined), null)
  assert.equal(getFirstOnTimeDay(['2026-12-25']), '2026-12-25')
  assert.equal(getFirstOnTimeDay(['2026-12-27', '2026-12-25', '2026-12-26']), '2026-12-25')
  assert.equal(getFirstOnTimeDay(['2027-01-02', '2026-12-30', '2027-01-01']), '2026-12-30')
})

const makeEntry = (day, time, mood, textLength, writtenDay = day) => ({
  entry_date: day,
  published_at: `${writtenDay}T${time}:00+07:00`,
  mood,
  ...(textLength !== undefined ? { text_length: textLength } : {}),
})

test('khóm hoa: 0, 1, 2, 3, 5 bài; bằng độ dài ưu tiên hoàn thành sau; tối đa 3 bông', () => {
  const day = '2026-12-21'
  const LO = { id: '3', name: 'Lo lắng', position: 3 }
  const YEN = { id: '4', name: 'Bình yên', position: 4 }
  const THUONG = { id: '5', name: 'Bình thường', position: 5 }

  // 0 bài
  assert.deepEqual(getMonthDays('2026-12', TODAY, [], []).find((d) => d.day === day).flowers, [])

  // 1 bài
  const d1 = getMonthDays('2026-12', TODAY, [makeEntry(day, '09:00', VUI, 100)], []).find((d) => d.day === day)
  assert.equal(d1.flowers.length, 1)
  assert.equal(d1.state, 'flower')
  assert.equal(d1.mood.id, VUI.id)

  // 2 bài (bài sau dài hơn)
  const d2 = getMonthDays('2026-12', TODAY, [makeEntry(day, '09:00', VUI, 100), makeEntry(day, '10:00', BUON, 500)], []).find(
    (d) => d.day === day,
  )
  assert.deepEqual(
    d2.flowers.map((f) => f.mood.id),
    [BUON.id, VUI.id],
  )
  assert.equal(d2.mood.id, BUON.id)

  // 3 bài bằng độ dài: ưu tiên hoàn thành sau
  const d3 = getMonthDays(
    '2026-12',
    TODAY,
    [makeEntry(day, '08:00', VUI, 200), makeEntry(day, '12:00', BUON, 200), makeEntry(day, '10:00', LO, 200)],
    [],
  ).find((d) => d.day === day)
  assert.deepEqual(
    d3.flowers.map((f) => f.mood.id),
    [BUON.id, LO.id, VUI.id],
  )

  // 5 bài: lấy đúng 3 bài dài nhất
  const d5 = getMonthDays(
    '2026-12',
    TODAY,
    [
      makeEntry(day, '08:00', VUI, 240),
      makeEntry(day, '09:00', BUON, 1320),
      makeEntry(day, '10:00', THUONG, 95),
      makeEntry(day, '11:00', YEN, 860),
      makeEntry(day, '12:00', LO, 410),
    ],
    [],
  ).find((d) => d.day === day)
  assert.deepEqual(
    d5.flowers.map((f) => f.mood.id),
    [BUON.id, YEN.id, LO.id],
  )
  assert.equal(d5.mood.id, BUON.id)
  assert.equal(getDayLabel(d5), '21 tháng 12, đã viết, Buồn, 3 bông')

  // text_length thiếu coi là 0
  const dMissing = getMonthDays(
    '2026-12',
    TODAY,
    [makeEntry(day, '08:00', VUI), makeEntry(day, '09:00', BUON, 10)],
    [],
  ).find((d) => d.day === day)
  assert.deepEqual(
    dMissing.flowers.map((f) => f.mood.id),
    [BUON.id, VUI.id],
  )
})

test('khóm hoa: bài bù dài hơn bài đúng ngày; không cảm xúc; chỉ câu trả lời; thống kê cảm xúc', () => {
  const day = '2026-12-21'
  const LO = { id: '3', name: 'Lo lắng', position: 3 }

  // Bài đúng ngày ngắn (180), bài bù dài (1500): bông chính vẫn là hoa đúng ngày
  const mixed = getMonthDays(
    '2026-12',
    TODAY,
    [makeEntry(day, '09:00', VUI, 180, day), makeEntry(day, '10:00', BUON, 1500, '2026-12-22')],
    [],
  ).find((d) => d.day === day)
  assert.equal(mixed.state, 'flower')
  assert.equal(mixed.mood.id, VUI.id)
  assert.deepEqual(
    mixed.flowers.map((f) => [f.state, f.mood.id]),
    [
      ['flower', VUI.id],
      ['bud', BUON.id],
    ],
  )

  // Bài không cảm xúc và câu trả lời không mọc thêm cây
  const withNone = getMonthDays(
    '2026-12',
    TODAY,
    [makeEntry(day, '09:00', VUI, 100), makeEntry(day, '10:00', null, 999)],
    [answer(day)],
  ).find((d) => d.day === day)
  assert.equal(withNone.flowers.length, 1)
  assert.equal(withNone.mood.id, VUI.id)

  // Chỉ câu trả lời
  const onlyAns = getMonthDays('2026-12', TODAY, [], [answer(day)]).find((d) => d.day === day)
  assert.equal(onlyAns.state, 'leaf')
  assert.deepEqual(onlyAns.flowers, [])

  // Thống kê cảm xúc chỉ tính bông chính
  const days = getMonthDays(
    '2026-12',
    TODAY,
    [
      makeEntry('2026-12-20', '09:00', VUI, 300),
      makeEntry('2026-12-20', '10:00', LO, 100),
      makeEntry('2026-12-21', '09:00', BUON, 500),
      makeEntry('2026-12-21', '10:00', LO, 200),
    ],
    [],
  )
  assert.deepEqual(
    countMoods(days).map((item) => [item.mood.id, item.count]),
    [
      [VUI.id, 1],
      [BUON.id, 1],
    ],
  )
})
