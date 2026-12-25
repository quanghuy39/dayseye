// Kiểm tra bộ tự lưu bằng một "Supabase giả" nằm trong bộ nhớ. Chạy bằng lệnh: npm test
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { compareWithRow, EMPTY_CONTENT, isBlank, toRow } from './entryFields.js'
import { createEntrySaver, startFromCopy, startFromRow, startNew } from './entrySaver.js'

let rows, stored, states, created, network, versions

const clone = (value) => structuredClone(value)
const fieldsOf = (title, text = '') => ({
  title, content: EMPTY_CONTENT, content_text: text, entry_date: '2026-12-25', category_id: 'c1', mood_id: null,
})

// network: 'on' bình thường, 'off' không gửi được, 'lost' gửi được nhưng mất câu trả lời.
async function reply(action) {
  if (network === 'off') throw new TypeError('Failed to fetch')
  const result = action()
  if (network === 'lost') throw new TypeError('Failed to fetch')
  return clone(result ?? null)
}

let clock = 0
const db = {
  get: (id) => reply(() => rows.find((row) => row.id === id)),
  findByDraftKey: (key) => reply(() => rows.find((row) => row.content.draftKey === key)),
  insert: ({ draftKey, fields, status }) =>
    reply(() => {
      const row = { ...toRow(fields, draftKey), id: `id${rows.length + 1}`, status: status ?? 'draft', updated_at: ++clock }
      row.published_at = status === 'done' ? clock : null
      rows.push(row)
      return row
    }),
  keepCurrentVersion: (id) => reply(() => void versions.push(rows.find((row) => row.id === id).title)),
  update: ({ id, updatedAt, draftKey, fields, status }) =>
    reply(() => {
      const row = rows.find((item) => item.id === id && item.updated_at === updatedAt && !item.deleted_at)
      if (!row) return null
      Object.assign(row, toRow(fields, draftKey), { updated_at: ++clock })
      if (status) Object.assign(row, { status, published_at: row.published_at ?? clock })
      return row
    }),
}

const getKey = ({ id, draftKey }) => id ?? `moi-${draftKey}`
const copies = {
  write: (copy) => {
    stored[getKey(copy)] = clone(copy)
    return true
  },
  remove: (copy) => delete stored[getKey(copy)],
}

function open(start) {
  return createEntrySaver({
    start, db, copies, onState: (state) => states.push(state.kind), onCreated: (id) => created.push(id),
  })
}

// Tắt các hẹn giờ còn lại để lệnh test kết thúc được.
const close = (saver) => saver.stop()

beforeEach(() => {
  rows = []
  stored = {}
  states = []
  created = []
  versions = []
  network = 'on'
})

test('bài mới chưa có chữ thì không tạo dòng, có chữ thì tạo đúng một dòng', async () => {
  const saver = open(startNew(fieldsOf('')))
  saver.change({ mood_id: 'm1' })
  await saver.saveNow()
  assert.equal(rows.length, 0)

  saver.change({ title: 'a' })
  const first = saver.saveNow()
  saver.change({ title: 'ab' }) // gõ thêm khi đang lưu lần đầu
  await Promise.all([first, saver.saveNow()])
  assert.equal(rows.length, 1)
  assert.equal(rows[0].title, 'ab')
  assert.deepEqual(created, ['id1'])
  assert.deepEqual(stored, {})
  close(saver)
})

test('mất mạng: giữ bản tạm, có mạng thì lưu, vẫn một dòng', async () => {
  const saver = open(startNew(fieldsOf('')))
  network = 'off'
  saver.change({ title: 'a' })
  assert.equal(await saver.saveNow(), false)
  assert.equal(states.at(-1), 'error')
  saver.change({ title: 'abc' })
  assert.equal(Object.values(stored)[0].fields.title, 'abc')

  network = 'on'
  assert.equal(await saver.saveNow(), true)
  assert.deepEqual(rows.map((row) => row.title), ['abc'])
  assert.deepEqual(stored, {})
  close(saver)
})

test('tạo dòng xong mà mất câu trả lời: không tạo dòng thứ hai', async () => {
  const saver = open(startNew(fieldsOf('')))
  network = 'lost'
  saver.change({ title: 'a' })
  await saver.saveNow()
  assert.equal(rows.length, 1)
  saver.change({ title: 'ab' })
  close(saver) // đóng tab
  await saver.saveNow()

  network = 'on'
  const reopened = open(startFromCopy(Object.values(stored)[0], null))
  assert.equal(await reopened.saveNow(), true)
  assert.deepEqual(rows.map((row) => row.title), ['ab'])
  assert.deepEqual(stored, {})
})

test('lần sửa bị mất câu trả lời không bị coi là sửa từ máy khác', async () => {
  const saver = open(startNew(fieldsOf('a')))
  saver.change({ title: 'a' })
  await saver.saveNow()
  network = 'lost'
  saver.change({ title: 'ab' })
  await saver.saveNow()
  network = 'on'
  saver.change({ title: 'abc' })
  assert.equal(await saver.saveNow(), true)
  assert.equal(rows[0].title, 'abc')
  close(saver)
})

test('bài bị sửa từ máy khác: không ghi đè, chờ chọn', async () => {
  const saver = open(startNew(fieldsOf('')))
  saver.change({ title: 'a' })
  await saver.saveNow()
  Object.assign(rows[0], { title: 'máy khác', updated_at: ++clock })
  saver.change({ title: 'máy này' })
  assert.equal(await saver.saveNow(), false)
  assert.equal(states.at(-1), 'conflict')
  assert.equal(rows[0].title, 'máy khác')
  assert.equal(stored.id1.fields.title, 'máy này')

  assert.equal(await saver.keepMine(), true)
  assert.deepEqual(versions, ['máy khác']) // bản kia được cất trước khi bị ghi đè
  assert.equal(rows[0].title, 'máy này')
  assert.deepEqual(stored, {})
  close(saver)
})

test('mở lại bản tạm: nhận ra bản mới hơn, bản trùng và bản bị sửa nơi khác', () => {
  const row = { ...toRow(fieldsOf('a'), 'k'), id: 'id1', status: 'draft', updated_at: 5, published_at: null }
  const copy = { id: 'id1', draftKey: 'k', status: 'draft', updatedAt: 5, fields: fieldsOf('ab') }
  assert.equal(compareWithRow(copy, row), 'newer')
  assert.equal(compareWithRow({ ...copy, updatedAt: 4 }, row), 'conflict')
  assert.equal(compareWithRow({ ...copy, updatedAt: 4, sent: fieldsOf('a') }, row), 'newer')
  assert.equal(compareWithRow({ ...copy, fields: fieldsOf('a'), updatedAt: 4 }, row), 'same')
  assert.equal(startFromCopy({ ...copy, updatedAt: 4 }, row).conflictRow, row)
  assert.equal(startFromCopy(copy, null).gone, true)
})

test('hoàn thành: chỉ báo thành công khi đã lưu, sửa sau đó vẫn là done', async () => {
  const saver = open(startNew(fieldsOf('')))
  saver.change({ title: 'a' })
  network = 'off'
  assert.equal(await saver.finish(), null)
  network = 'on'
  await saver.saveNow()
  assert.equal(rows[0].status, 'draft') // lỗi thì lần tự lưu sau không tự hoàn thành

  const publishedAt = await saver.finish()
  assert.equal(rows[0].status, 'done')
  assert.equal(publishedAt, rows[0].published_at)
  saver.change({ title: 'ab' })
  await saver.saveNow()
  assert.deepEqual([rows[0].title, rows[0].status, rows[0].published_at], ['ab', 'done', publishedAt])

  saver.change({ title: '' })
  assert.equal(await saver.saveNow(), false)
  assert.equal(states.at(-1), 'blank')
  assert.equal(rows[0].title, 'ab')
  close(saver)
})

test('bài bị xóa ở nơi khác: báo ra, lưu thành bài mới được', async () => {
  rows = [{ ...toRow(fieldsOf('a'), 'k'), id: 'id9', status: 'draft', updated_at: 1, published_at: null }]
  const saver = open(startFromRow(rows[0]))
  rows = []
  saver.change({ title: 'ab' })
  assert.equal(await saver.saveNow(), false)
  assert.equal(states.at(-1), 'gone')
  assert.equal(await saver.saveAsNew(), true)
  assert.deepEqual(rows.map((row) => row.title), ['ab'])
  assert.deepEqual(stored, {})
  close(saver)
})

test('chọn giữ bản trên máy này rồi mất mạng, đóng tab: mở lại vẫn cất bản kia trước khi ghi đè', async () => {
  rows = [{ ...toRow(fieldsOf('a'), 'k'), id: 'id9', status: 'draft', updated_at: ++clock, published_at: null }]
  const saver = open(startFromRow(rows[0]))
  Object.assign(rows[0], { title: 'máy khác', updated_at: ++clock })
  saver.change({ title: 'máy này' })
  await saver.saveNow()
  network = 'off'
  assert.equal(await saver.keepMine(), false)
  close(saver)
  await saver.saveNow()
  assert.deepEqual(versions, [])

  network = 'on'
  const reopened = open(startFromCopy(clone(stored.id9), clone(rows[0])))
  assert.equal(await reopened.saveNow(), true)
  assert.deepEqual(versions, ['máy khác'])
  assert.equal(rows[0].title, 'máy này')
  reopened.change({ title: 'máy này 2' })
  await reopened.saveNow()
  assert.equal(versions.length, 1) // chỉ cất một lần
  close(reopened)
})

test('bài vào "Đã xóa gần đây" khi máy này đang gõ: không ghi đè, giữ bản tạm', async () => {
  rows = [{ ...toRow(fieldsOf('a'), 'k'), id: 'id9', status: 'draft', updated_at: ++clock, published_at: null }]
  const saver = open(startFromRow(rows[0]))
  Object.assign(rows[0], { deleted_at: 'x', updated_at: ++clock })
  saver.change({ title: 'ab' })
  assert.equal(await saver.saveNow(), false)
  assert.equal(states.at(-1), 'gone')
  assert.equal(rows[0].title, 'a')
  assert.equal(stored.id9.fields.title, 'ab')
  assert.equal(startFromCopy(stored.id9, rows[0]).inTrash, true)

  assert.equal(await saver.saveAsNew(), true)
  assert.deepEqual(rows.map((row) => row.title), ['a', 'ab'])
  assert.notEqual(rows[1].content.draftKey, 'k')
  assert.deepEqual(stored, {})
  close(saver)
})

test('bài mới bị xóa ở máy khác trước khi máy này biết id: không tạo dòng trùng draftKey', async () => {
  const saver = open(startNew(fieldsOf('')))
  network = 'lost'
  saver.change({ title: 'a' })
  await saver.saveNow()
  Object.assign(rows[0], { deleted_at: 'x', updated_at: ++clock })
  network = 'on'
  saver.change({ title: 'ab' })
  assert.equal(await saver.saveNow(), false)
  assert.equal(states.at(-1), 'gone')
  assert.deepEqual(rows.map((row) => row.title), ['a'])
  close(saver)
})

test('bài chỉ có khoảng trắng là bài trống', () => {
  assert.equal(isBlank(fieldsOf(' ', '\n ')), true)
  assert.equal(isBlank(fieldsOf('', 'a')), false)
})
