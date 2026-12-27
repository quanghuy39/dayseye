// Kiểm tra exportFiles.js. Chạy bằng lệnh: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildHtml, buildJson, countItems, escapeHtml, getFileName } from './exportFiles.js'

const date = new Date('2026-12-25T18:30:00Z') // 01:30 ngày 26/12 ở Hà Nội
const content = { type: 'doc', content: [{ type: 'paragraph' }], draftKey: 'ma-1' }

const entry = (id, day, more) => ({
  id,
  entry_date: day,
  title: `Bài ${id}`,
  content,
  content_text: `chữ của ${id}`,
  published_at: `${day}T10:00:00+00:00`,
  updated_at: `${day}T10:00:00+00:00`,
  category: { name: 'Cá nhân' },
  mood: null,
  ...more,
})

const data = {
  entries: [
    entry('c', '2026-12-24', { mood: { name: 'Vui' } }),
    entry('a', '2026-11-30'),
    entry('b', '2026-12-12', { title: '  ', published_at: '2026-12-14T03:00:00+00:00' }),
  ],
  entryDrafts: [entry('d', '2026-12-21', { title: 'Kế hoạch', published_at: null })],
  answers: [
    { id: '2', question_date: '2026-12-23', content: 'Sau', question: { text: 'Câu sau?' } },
    { id: '1', question_date: '2026-12-22', content: 'Trước\ndòng hai', question: { text: 'Câu trước?' } },
  ],
  letters: [
    {
      id: 'l', title: 'Thư cũ', content: 'Nhớ ngủ đủ', created_at: '2026-03-02T01:00:00+00:00', open_date: '2026-06-10',
      opened_at: '2026-06-10T01:00:00+00:00', reply: 'Đã ngủ', replied_at: '2026-06-11T01:00:00+00:00',
    },
  ],
  textDrafts: [
    { id: 'x', kind: 'answer', question_date: '2026-12-24', title: '', content: 'nháp một', open_date: null, question: { text: 'Câu nháp?' }, updated_at: '2026-12-18T01:00:00+00:00' },
    { id: 'y', kind: 'letter', title: '', content: 'nháp hai', open_date: '2027-06-25', updated_at: '2026-12-19T01:00:00+00:00' },
    { id: 'z', kind: 'reply', letter_id: 'l', letter_title: 'Thư cũ', title: '', content: 'nháp ba', open_date: null, updated_at: '2026-12-20T01:00:00+00:00' },
  ],
  unopenedCount: 2,
  categories: [{ id: 'k', name: 'Cá nhân' }],
  moods: [{ id: 'm', name: 'Buồn', is_hidden: true }],
}
const options = { name: 'Huy', date, toHtml: (_, text) => `<p>${escapeHtml(text)}</p>` }

// Kiểm tra các chữ xuất hiện đúng thứ tự.
function assertOrder(text, parts) {
  let from = 0
  for (const part of parts) {
    const index = text.indexOf(part, from)
    assert.notEqual(index, -1, `thiếu hoặc sai thứ tự: ${part}`)
    from = index + part.length
  }
}

test('tên file lấy ngày theo giờ Hà Nội', () => {
  assert.equal(getFileName(date, 'html'), 'nhat-ky-2026-12-26.html')
  assert.equal(getFileName(date, 'json'), 'nhat-ky-2026-12-26.json')
})

test('đếm số mục, bản nháp gồm cả hai nơi', () => {
  assert.deepEqual(countItems(data), { entries: 3, answers: 2, letters: 1, drafts: 4, notes: 0, achievements: 0 })
})

test('.html có đủ các phần, từ cũ đến mới, nháp ở cuối', () => {
  const html = buildHtml(data, options)
  assert.ok(html.startsWith('<!DOCTYPE html>'))
  assertOrder(html, [
    '<meta charset="utf-8">', 'Nhật ký của Huy', 'Tải ngày 26/12/2026. 3 bài, 2 câu trả lời, 1 thư đã mở, 4 bản nháp.',
    'Nhật ký, tháng 11/2026', 'Bài a', 'Nhật ký, tháng 12/2026',
    'Không có tiêu đề', 'Thứ Bảy, 12/12/2026. Cá nhân. Viết bù ngày 14/12/2026.', 'chữ của b',
    'Bài c', 'Thứ Năm, 24/12/2026. Cá nhân. Vui.',
    '<h2>Câu trả lời', 'Câu trước?', 'Trước\ndòng hai', 'Câu sau?',
    '<h2>Thư đã mở', 'Thư cũ', 'Viết 02/03/2026, mở 10/06/2026', 'Nhớ ngủ đủ', 'Phản hồi, 11/06/2026:', 'Đã ngủ',
    '<h2>Bản nháp', 'Kế hoạch', 'Nháp nhật ký, ngày 21/12/2026',
    'Câu nháp?', 'Nháp câu trả lời, ngày 24/12/2026', 'nháp một', 'Nháp thư, ngày mở 25/06/2027', 'nháp hai',
    'Phản hồi thư “Thư cũ”', 'nháp ba',
  ])
})

test('.html: mọi chữ người dùng gõ đều được đổi ký tự đặc biệt', () => {
  const bad = `<script>alert("1")</script> & 'x' 🌷`
  const html = buildHtml(
    {
      ...data,
      entries: [entry('a', '2026-12-01', { title: bad, content_text: bad, category: { name: bad }, mood: { name: bad } })],
      entryDrafts: [entry('d', '2026-12-01', { title: bad, content_text: bad })],
      answers: [{ id: '1', question_date: '2026-12-01', content: bad, question: { text: bad } }],
      letters: [{ ...data.letters[0], title: bad, content: bad, reply: bad }],
      textDrafts: data.textDrafts.map((draft) => ({ ...draft, title: bad, content: bad, letter_title: bad })),
    },
    { ...options, name: bad },
  )
  assert.ok(!html.includes('<script'))
  assert.ok(html.includes('&lt;script&gt;alert(&quot;1&quot;)&lt;/script&gt; &amp; &#39;x&#39; 🌷'))
})

test('.html bỏ phần không có gì', () => {
  const html = buildHtml({ ...data, answers: [], letters: [], entryDrafts: [], textDrafts: [] }, options)
  assert.ok(!html.includes('href="#thu"') && !html.includes('<h2>Bản nháp'))
  assert.ok(html.includes('href="#nhat-ky"'))
})

test('.json có phiên bản, giờ tải, giữ nguyên content', () => {
  const file = JSON.parse(buildJson(data, options))
  assert.equal(file.version, 1)
  assert.equal(file.exported_at, '2026-12-25T18:30:00.000Z')
  assert.equal(file.unopened_letters, 2)
  assert.deepEqual(file.entries.map((item) => item.id), ['a', 'b', 'c'])
  assert.deepEqual(file.entries[0].content, content)
  assert.deepEqual(file.drafts.entries.map((item) => item.id), ['d'])
  assert.deepEqual(file.drafts.texts.map((item) => item.id), ['x', 'y', 'z'])
  assert.equal(file.moods[0].is_hidden, true)
})
