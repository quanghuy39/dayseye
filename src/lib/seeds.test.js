// Kiểm tra hàm thuần tổng hợp phần thưởng hạt giống.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatBackfillNotice, getSeedReasonLabel, summarizeSeedReward } from './seedMath.js'

test('getSeedReasonLabel trả về đúng câu theo mục 2.17', () => {
  assert.equal(getSeedReasonLabel({ reason: 'entry', amount: 5 }), 'Bài nhật ký đầu tiên hôm nay')
  assert.equal(getSeedReasonLabel({ reason: 'entry', amount: 2 }), 'Viết bù trong 3 ngày')
  assert.equal(getSeedReasonLabel({ reason: 'answer', amount: 3 }), 'Trả lời câu hỏi hôm nay')
  assert.equal(getSeedReasonLabel({ reason: 'answer', amount: 1 }), 'Trả lời bù')
  assert.equal(getSeedReasonLabel({ reason: 'character', amount: 10 }), 'Nhân vật mới')
})

test('summarizeSeedReward gộp bài mới + nhân vật mới và tách bài cũ', () => {
  const result = summarizeSeedReward(
    {
      total: 105,
      added: [
        { reason: 'entry', ref: '2026-12-26', amount: 5 },
        { reason: 'character', ref: 'snail', amount: 10 },
        { reason: 'entry', ref: '2026-12-20', amount: 5 },
        { reason: 'answer', ref: '2026-12-21', amount: 3 },
      ],
    },
    { day: '2026-12-26', reason: 'entry', newGuests: ['snail'] },
  )
  assert.equal(result.amount, 15)
  assert.equal(result.total, 105)
  assert.deepEqual(result.lines, ['Bài nhật ký đầu tiên hôm nay', 'Nhân vật mới'])
  assert.equal(result.backfillAmount, 8)
  assert.equal(formatBackfillNotice(result.backfillAmount), 'Bạn được 8 hạt giống cho những ngày đã viết.')
})

test('summarizeSeedReward khi không có khoản nào được cộng', () => {
  const result = summarizeSeedReward({ total: 40, added: [] }, { day: '2026-12-26', reason: 'entry' })
  assert.equal(result.amount, 0)
  assert.deepEqual(result.lines, [])
  assert.equal(result.backfillAmount, 0)
  assert.equal(formatBackfillNotice(0), '')
})
