// Kiểm tra notifications.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getNotifications } from './notifications.js'

const today = '2026-12-25'
const nothing = { today, letters: [], answeredDays: ['2026-12-22', '2026-12-23', '2026-12-24', today], hasEntry: false }

test('đã trả lời hết và không có thư: không có gì cần xem', () => {
  assert.deepEqual(getNotifications(nothing), [])
})

test('thư đứng đầu, rồi câu hỏi sắp hết hạn trước, rồi hôm nay chưa viết', () => {
  const letters = [
    { id: 'a', title: 'Gửi mùa đông', created_at: '2026-06-24T18:00:00Z' }, // 01:00 ngày 25/6 ở Hà Nội
    { id: 'b', title: 'Thư hai', created_at: '2026-06-26T03:00:00Z' },
  ]
  const items = getNotifications({ today, letters, answeredDays: ['2026-12-23'], hasEntry: false })
  assert.deepEqual(
    items.map((item) => item.to),
    ['/thu/a', '/thu/b', '/cau-hoi?ngay=2026-12-22', '/cau-hoi?ngay=2026-12-24', '/nhat-ky/viet'],
  )
  assert.equal(items[0].detail, 'Gửi mùa đông, viết 25/06/2026')
  assert.equal(items[2].title, 'Câu hỏi ngày 22/12 chưa trả lời')
  assert.equal(items[2].detail, 'Còn trả lời bù được đến hết hôm nay')
  assert.equal(items[3].detail, 'Còn trả lời bù được đến hết ngày 27/12')
})

test('hôm nay có bài hoặc có câu trả lời thì không nhắc viết', () => {
  const kinds = (input) => getNotifications({ ...nothing, ...input }).map((item) => item.kind)
  const pastDays = nothing.answeredDays.slice(0, 3)
  assert.deepEqual(kinds({ answeredDays: pastDays }), ['today'])
  assert.deepEqual(kinds({ answeredDays: pastDays, hasEntry: true }), [])
  assert.deepEqual(kinds({ answeredDays: [...pastDays, today] }), [])
})

test('câu hỏi của hôm nay không nằm trong danh sách, qua năm mới vẫn đúng', () => {
  const items = getNotifications({ today: '2027-01-01', letters: [], answeredDays: [], hasEntry: true })
  assert.deepEqual(
    items.map((item) => item.title),
    ['Câu hỏi ngày 29/12 chưa trả lời', 'Câu hỏi ngày 30/12 chưa trả lời', 'Câu hỏi ngày 31/12 chưa trả lời'],
  )
  assert.equal(items[2].detail, 'Còn trả lời bù được đến hết ngày 3/1')
})
