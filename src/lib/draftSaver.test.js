// Kiểm tra bộ tự lưu nháp bằng một "Supabase giả" nằm trong bộ nhớ. Chạy bằng lệnh: npm test
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { createDraftSaver, EMPTY_DRAFT, startDraft } from './draftSaver.js'

let row, letters, stored, states, network, clock, opened

const text = (content, more) => ({ ...EMPTY_DRAFT, content, ...more })

// network: 'on' bình thường, 'off' không gửi được, 'lost' gửi được nhưng mất câu trả lời.
async function reply(action) {
  await null
  if (network === 'off') throw new TypeError('Failed to fetch')
  const result = action()
  if (network === 'lost') throw new TypeError('Failed to fetch')
  return structuredClone(result)
}

// Mỗi ô viết chỉ có một nháp, nên row là cả bảng drafts.
const db = {
  find: () => reply(() => row),
  insert: ({ id, fields }) =>
    reply(() => {
      if (row || letters[id]) return undefined
      row = { id, ...fields, updated_at: ++clock }
      return row
    }),
  update: ({ id, updatedAt, fields }) =>
    reply(() => {
      if (row?.id !== id || row.updated_at !== updatedAt) return undefined
      row = { id, ...fields, updated_at: ++clock }
      return row
    }),
  remove: ({ id, updatedAt }) =>
    reply(() => {
      if (row?.id === id && row.updated_at === updatedAt) row = undefined
    }),
  seal: ({ id, fields }) =>
    reply(() => {
      if (!letters[id]) {
        if (fields.open_date === 'đã qua') throw { code: 'P0001', message: 'Ngày mở sớm nhất là ngày mai' }
        letters[id] = fields.content
      }
      if (row?.id === id) row = undefined
    }),
}

const copies = {
  write: (copy) => {
    stored[copy.key] = structuredClone(copy)
    return true
  },
  remove: (key) => delete stored[key],
}

// Mở ô viết như trang web làm: đọc bản tạm, đọc nháp trên Supabase, rồi tạo bộ tự lưu.
function open(base = EMPTY_DRAFT) {
  const { start, usedKeys } = startDraft({ base, row: structuredClone(row), stored: Object.values(stored) })
  usedKeys.forEach(copies.remove)
  const saver = createDraftSaver({ start, db, copies, onState: (state) => states.push(state.kind) })
  opened.push(saver)
  return { saver, fields: start.fields, start }
}
const copyTexts = () => Object.values(stored).map((copy) => copy.fields.content)
const elsewhere = (content) => (row = { ...row, content, updated_at: ++clock })

beforeEach(() => {
  opened?.forEach((saver) => saver.close()) // tắt các hẹn giờ của test trước
  row = undefined
  letters = {}
  stored = {}
  states = []
  network = 'on'
  clock = 0
  opened = []
})
test.after(() => opened.forEach((saver) => saver.close()))

test('gõ thì có bản tạm ngay, lưu xong bản tạm mới mất', async () => {
  const { saver } = open()
  saver.change({ content: 'a' })
  assert.deepEqual(copyTexts(), ['a'])
  const saving = saver.saveNow()
  saver.change({ content: 'ab' }) // gõ thêm khi đang lưu
  await saving
  assert.equal(row.content, 'ab')
  assert.deepEqual(stored, {})
})

test('mất mạng, đóng tab, mở lại: còn đủ chữ và lưu tiếp được', async () => {
  const { saver } = open()
  network = 'off'
  saver.change({ content: 'a' })
  assert.equal(await saver.saveNow(), false)
  assert.equal(states.at(-1), 'error')
  await saver.stop()

  network = 'on'
  const again = open()
  assert.equal(again.fields.content, 'a')
  assert.equal(await again.saver.start(), true)
  assert.equal(row.content, 'a')
  assert.deepEqual(stored, {})
})

test('đã ghi mà mất câu trả lời: không bị coi là sửa ở nơi khác', async () => {
  const { saver } = open()
  network = 'lost'
  saver.change({ content: 'a' })
  await saver.saveNow()
  saver.change({ content: 'ab' })
  await saver.stop()
  network = 'on'
  const again = open()
  assert.equal(await again.saver.start(), true)
  assert.equal(row.content, 'ab')
  assert.ok(!states.includes('conflict'))
})

test('nháp bị sửa ở nơi khác: hỏi, chọn bản nào cũng được', async () => {
  for (const choice of ['keepMine', 'useSaved']) {
    row = { id: 'n1', ...text('a'), updated_at: ++clock }
    const { saver } = open()
    elsewhere('máy khác')
    saver.change({ content: 'máy này' })
    assert.equal(await saver.saveNow(), false)
    assert.equal(states.at(-1), 'conflict')
    assert.equal(row.content, 'máy khác')
    assert.deepEqual(copyTexts(), ['máy này'])
    await saver[choice]()
    assert.equal(row.content, choice === 'keepMine' ? 'máy này' : 'máy khác')
    assert.deepEqual(stored, {})
  }
})

test('hai máy cùng tạo nháp đầu tiên: máy sau phải hỏi', async () => {
  const { saver } = open()
  row = { id: 'n2', ...text('máy khác'), updated_at: ++clock }
  saver.change({ content: 'máy này' })
  assert.equal(await saver.saveNow(), false)
  assert.equal(states.at(-1), 'conflict')
})

test('nháp không còn trên Supabase: không tự xóa chữ, giữ thành nháp mới được', async () => {
  row = { id: 'n1', ...text('a'), updated_at: ++clock }
  const { saver } = open()
  row = undefined
  saver.change({ content: 'ab' })
  assert.equal(await saver.saveNow(), false)
  assert.equal(states.at(-1), 'gone')
  assert.deepEqual(copyTexts(), ['ab'])
  assert.equal(open().start.gone, true) // tải lại trang vẫn báo

  assert.equal(await saver.saveAsNew(), true)
  assert.equal(row.content, 'ab')
  assert.notEqual(row.id, 'n1')
})

test('hai cửa sổ cùng còn chữ chưa lưu: không cửa sổ nào xóa bản tạm của cửa sổ kia', async () => {
  row = { id: 'n1', ...text('a'), updated_at: ++clock }
  const first = open().saver
  const second = open().saver
  second.change({ content: 'cửa sổ hai' })
  first.change({ content: 'cửa sổ một' })
  await first.saveNow()
  assert.deepEqual(copyTexts(), ['cửa sổ hai'])
  second.close = () => {} // đóng cửa sổ hai đột ngột, chỉ còn bản tạm
  assert.equal(open().start.conflictRow.content, 'cửa sổ một')
})

test('xóa trắng ô chữ: nháp trên Supabase còn nguyên, kể cả khi xóa từng chữ', async () => {
  const { saver } = open()
  saver.change({ content: 'một câu dài' })
  await saver.saveNow()
  saver.change({ content: 'm' })
  saver.change({ content: '' })
  assert.equal(await saver.saveNow(), true)
  assert.equal(row.content, 'một câu dài')
  assert.deepEqual(stored, {})

  network = 'off'
  saver.change({ content: 'chữ viết lúc mất mạng, rất dài' })
  saver.change({ content: ' \n' })
  await saver.saveNow()
  assert.deepEqual(copyTexts(), ['chữ viết lúc mất mạng, rất dài'])
})

test('sửa rồi gõ lại đúng chữ đã lưu chính thức thì không tạo nháp', async () => {
  const { saver } = open(text('câu trả lời'))
  saver.change({ content: 'câu trả lời.' })
  saver.change({ content: 'câu trả lời' })
  await saver.saveNow()
  assert.equal(row, undefined)
  assert.deepEqual(stored, {})
})

test('lưu chính thức xong: nháp bị xóa, lần tự lưu đang chạy dở không tạo lại nháp', async () => {
  const { saver } = open()
  saver.change({ content: 'a' })
  saver.saveNow() // tự lưu đang chạy dở
  assert.equal(await saver.saveNow(), true) // trang luôn chờ lưu nháp xong rồi mới lưu chính thức
  await saver.complete()
  saver.change({ content: 'b' })
  await saver.saveNow()
  assert.equal(row, undefined)
  assert.deepEqual(stored, {})
})

test('bỏ nháp: mất mạng thì báo lỗi và còn nguyên, bị sửa ở nơi khác thì không xóa', async () => {
  const { saver } = open()
  saver.change({ content: 'a' })
  await saver.saveNow()
  network = 'off'
  assert.ok(await saver.discard())
  assert.equal(row.content, 'a')
  network = 'on'
  elsewhere('máy khác viết thêm')
  assert.ok(await saver.discard())
  assert.equal(row.content, 'máy khác viết thêm')
  await saver.useSaved()
  assert.equal(await saver.discard(), undefined)
  assert.equal(row, undefined)
})

test('niêm phong: mất mạng trước khi biết kết quả thì khóa, thử lại chỉ có một thư đủ chữ', async () => {
  const { saver } = open()
  saver.change({ title: 't', content: 'thư', open_date: 'mai' })
  await saver.saveNow()
  network = 'lost'
  assert.equal((await saver.seal()).kind, 'unknown')
  saver.change({ content: 'sửa thêm' }) // ô chữ đã khóa
  assert.equal(await saver.saveNow(), false)

  network = 'on'
  const again = open() // tải lại trang
  assert.equal(again.start.sealing, true)
  assert.equal(again.fields.content, 'thư')
  await again.saver.start()
  assert.equal((await again.saver.seal()).kind, 'sealed')
  assert.deepEqual(Object.values(letters), ['thư'])
  assert.equal(row, undefined)
  assert.deepEqual(stored, {})
})

test('niêm phong chưa tới máy chủ, máy khác viết thêm vào nháp: thử lại thì hỏi, không niêm phong bản cũ', async () => {
  const { saver } = open()
  saver.change({ title: 't', content: 'thư', open_date: 'mai' })
  await saver.saveNow()
  const seal = db.seal
  db.seal = async () => {
    throw new TypeError('Failed to fetch')
  }
  assert.equal((await saver.seal()).kind, 'unknown')
  db.seal = seal
  elsewhere('thư, viết thêm')
  assert.equal((await saver.seal()).kind, 'stopped')
  assert.equal(states.at(-1), 'conflict')
  assert.deepEqual(letters, {})
  assert.equal(row.content, 'thư, viết thêm')
})

test('ngày mở đã qua: chắc chắn chưa niêm phong nên mở khóa, sửa tiếp được', async () => {
  const { saver } = open()
  saver.change({ title: 't', content: 'thư', open_date: 'đã qua' })
  const result = await saver.seal()
  assert.equal(result.kind, 'error')
  saver.change({ open_date: 'mai' })
  assert.equal((await saver.seal()).kind, 'sealed')
  assert.deepEqual(stored, {})
})

test('thư đã niêm phong ở cửa sổ khác: cửa sổ này không tạo lại nháp cùng id', async () => {
  const { saver } = open()
  saver.change({ content: 'thư' })
  await saver.saveNow()
  const second = open().saver
  await saver.seal()
  second.change({ content: 'thư, thêm' })
  assert.equal(await second.saveNow(), false)
  assert.equal(states.at(-1), 'gone')
  assert.equal(row, undefined)
})

test('bản tạm cũ không có mood_id: coi là null, không báo xung đột sai và không mất chữ', async () => {
  // Nháp trên Supabase đã có chữ giống bản tạm, mood_id là null.
  const legacyFields = { title: 'Chào', content: 'Nội dung cũ', open_date: '2027-01-01' }
  row = { id: 'draft-1', ...legacyFields, mood_id: null, updated_at: '2026-12-27T01:00:00Z' }
  stored.old = {
    key: 'old',
    id: 'draft-1',
    exists: true,
    updatedAt: '2026-12-27T01:00:00Z',
    fields: legacyFields,
    savedFields: legacyFields,
    sent: null,
  }
  const { start, saver } = open()
  assert.equal(start.conflictRow, undefined)
  assert.equal(start.fields.content, 'Nội dung cũ')
  assert.equal(saver.getFields().mood_id, null)
})

test('đổi riêng cảm xúc trong nháp: nhận ra thay đổi, nháp chỉ có cảm xúc vẫn tính là trống', async () => {
  const { isBlankDraft, sameDraft } = await import('./draftSaver.js')
  assert.equal(isBlankDraft({ title: '', content: '', open_date: null, mood_id: 'mood-1' }), true)
  assert.equal(
    sameDraft(
      { title: 'a', content: 'b', open_date: '2027-01-01', mood_id: 'mood-1' },
      { title: 'a', content: 'b', open_date: '2027-01-01', mood_id: 'mood-2' },
    ),
    false,
  )
  assert.equal(
    sameDraft(
      { title: 'a', content: 'b', open_date: '2027-01-01', mood_id: null },
      { title: 'a', content: 'b', open_date: '2027-01-01' },
    ),
    true,
  )

  const { saver } = open()
  saver.change({ title: 'Tiêu đề', content: 'Nội dung', open_date: '2027-01-01', mood_id: 'mood-1' })
  await saver.saveNow()
  assert.equal(row.mood_id, 'mood-1')

  saver.change({ mood_id: 'mood-2' })
  await saver.saveNow()
  assert.equal(row.mood_id, 'mood-2')
})
