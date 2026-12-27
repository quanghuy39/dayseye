// Kiểm tra bloomInfo.js cho đủ 5 trường hợp hộp báo sau khi hoàn thành bài (mục 2.28).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getBloomInfo } from './bloomInfo.js'

const DAY = '2026-12-27'
const LATE_TIME = '2026-12-29T10:00:00+07:00'
const ON_TIME = '2026-12-27T10:00:00+07:00'
const VUI = { id: 'vui', name: 'Vui', flower: 'cuc', color: '#fdbb2e', face: 'cuoi', position: 1 }
const BUON = { id: 'buon', name: 'Buồn', flower: 'sen', color: '#8fb6ea', face: 'buon', position: 4 }

const makeEntry = (idx, mood, len = 100, publishedAt = ON_TIME) => ({
  id: `e${idx}`,
  entry_date: DAY,
  published_at: publishedAt,
  text_length: len,
  mood,
})

test('lỗi mạng (dayEntries = null) dùng câu cũ', () => {
  const onTimeInfo = getBloomInfo({ day: DAY, publishedAt: ON_TIME, mood: VUI, dayEntries: null })
  assert.equal(onTimeInfo.kind, 'single')
  assert.equal(onTimeInfo.title, 'Bông hoa ngày 27/12 đã nở')

  const lateInfo = getBloomInfo({ day: DAY, publishedAt: LATE_TIME, mood: VUI, dayEntries: null })
  assert.equal(lateInfo.kind, 'single')
  assert.equal(lateInfo.title, 'Ngày 27/12 có thêm một nụ hoa')
})

test('trường hợp 1: bông đầu tiên của ngày', () => {
  const info = getBloomInfo({ day: DAY, publishedAt: ON_TIME, mood: VUI, dayEntries: [makeEntry(1, VUI)] })
  assert.equal(info.kind, 'single')
  assert.equal(info.title, 'Bông hoa ngày 27/12 đã nở')

  const lateInfo = getBloomInfo({ day: DAY, publishedAt: LATE_TIME, mood: BUON, dayEntries: [makeEntry(1, BUON, 50, LATE_TIME)] })
  assert.equal(lateInfo.kind, 'single')
  assert.equal(lateInfo.title, 'Ngày 27/12 có thêm một nụ hoa')
})

test('trường hợp 2: bông thứ hai và thứ ba', () => {
  const two = getBloomInfo({
    day: DAY,
    publishedAt: ON_TIME,
    mood: BUON,
    dayEntries: [makeEntry(1, VUI, 100), makeEntry(2, BUON, 80)],
  })
  assert.equal(two.kind, 'cluster')
  assert.equal(two.title, 'Ngày 27/12 có thêm một bông hoa nữa')
  assert.equal(two.message, 'Khóm hoa ngày này giờ có 2 bông.')
  assert.equal(two.flowers.length, 2)

  const threeLate = getBloomInfo({
    day: DAY,
    publishedAt: LATE_TIME,
    mood: BUON,
    dayEntries: [makeEntry(1, VUI, 100), makeEntry(2, VUI, 80), makeEntry(3, BUON, 60, LATE_TIME)],
  })
  assert.equal(threeLate.kind, 'cluster')
  assert.equal(threeLate.title, 'Ngày 27/12 có thêm một nụ hoa nữa')
  assert.equal(threeLate.message, 'Khóm hoa ngày này giờ có 3 bông.')
  assert.equal(threeLate.flowers.length, 3)
})

test('trường hợp 3: từ bài có cảm xúc thứ tư', () => {
  const four = getBloomInfo({
    day: DAY,
    publishedAt: ON_TIME,
    mood: VUI,
    dayEntries: [makeEntry(1, VUI, 200), makeEntry(2, BUON, 150), makeEntry(3, VUI, 120), makeEntry(4, BUON, 30)],
  })
  assert.equal(four.kind, 'cluster')
  assert.equal(four.title, 'Đã lưu thêm một bài cho ngày 27/12')
  assert.equal(four.message, 'Khóm hoa đã đủ 3 bông, nên giữ 3 bài dài nhất trong ngày.')
  assert.equal(four.flowers.length, 3)
})

test('trường hợp 4: bài không có cảm xúc khi ngày đã có hoa hoặc nụ', () => {
  const info = getBloomInfo({
    day: DAY,
    publishedAt: ON_TIME,
    mood: null,
    dayEntries: [makeEntry(1, VUI, 100), makeEntry(2, null, 40)],
  })
  assert.equal(info.kind, 'cluster')
  assert.equal(info.title, 'Đã lưu thêm một bài cho ngày 27/12')
  assert.equal(info.message, 'Bài không chọn cảm xúc nên không mọc thêm hoa.')
  assert.equal(info.flowers.length, 1)
})

test('trường hợp 5: bài không có cảm xúc khi ngày đã có cây lá', () => {
  const withAnswer = getBloomInfo({
    day: DAY,
    publishedAt: ON_TIME,
    mood: null,
    dayEntries: [makeEntry(1, null, 40)],
    hasAnswer: true,
  })
  assert.equal(withAnswer.kind, 'leaf')
  assert.equal(withAnswer.title, 'Đã lưu thêm một bài cho ngày 27/12')

  const withPrevLeafEntry = getBloomInfo({
    day: DAY,
    publishedAt: ON_TIME,
    mood: null,
    dayEntries: [makeEntry(1, null, 40), makeEntry(2, null, 60)],
    hasAnswer: false,
  })
  assert.equal(withPrevLeafEntry.kind, 'leaf')
  assert.equal(withPrevLeafEntry.title, 'Đã lưu thêm một bài cho ngày 27/12')

  const firstLeaf = getBloomInfo({
    day: DAY,
    publishedAt: ON_TIME,
    mood: null,
    dayEntries: [makeEntry(1, null, 40)],
    hasAnswer: false,
  })
  assert.equal(firstLeaf.kind, 'leaf')
  assert.equal(firstLeaf.title, 'Ngày 27/12 có thêm một cây lá xanh')
})
