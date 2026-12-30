// Chạy thử Code.gs trên máy, với Google Drive, Gmail và Supabase giả lập. Chạy bằng lệnh: npm test
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { gunzipSync, gzipSync } from 'node:zlib'

const code = readFileSync(new URL('Code.gs', import.meta.url), 'utf8')
const NAMES = ['profiles', 'user_keys', 'characters', 'seed_log', 'garden_items', 'categories', 'moods', 'entries', 'answers', 'letters', 'letter_contents', 'drafts', 'note_kinds', 'notes', 'achievements', 'app_settings']
const GB = 1024 ** 3

let db, properties, files, folders, triggers, emails, fetchCount, sleeps, onFetch, now, freeBytes, breakFile

beforeEach(() => {
  db = Object.fromEntries(NAMES.map((name) => [name, []]))
  db.app_settings = [{ id: 1, max_users: 10 }]
  addEntries(3)
  properties = { SUPABASE_URL: 'https://x.test/', SUPABASE_KEY: 'k', BACKUP_TOKEN: 'mat-ma', ALERT_EMAIL: 'toi@x.test' }
  files = []
  folders = []
  triggers = []
  emails = []
  fetchCount = 0
  sleeps = 0
  onFetch = () => {}
  now = '2026-12-25T20:00:00Z' // 3 giờ sáng thứ Bảy ở Hà Nội
  freeBytes = 10 * GB
  breakFile = false
})

function addEntries(count) {
  for (let i = 0; i < count; i++) {
    db.entries.push({ id: String(db.entries.length).padStart(6, '0'), title: 'Tiếng Việt có dấu 🌼' })
  }
}

// Làm giống hàm backup_rows trong database.
function answer({ p_token, p_table, p_after }) {
  if (p_token !== 'mat-ma') return { code: 401, body: { message: 'Sai mã sao lưu' } }
  const key = p_table === 'letter_contents' ? 'letter_id' : 'id'
  const rows = db[p_table].filter((row) => p_after === null || String(row[key]) > p_after).slice(0, 500)
  return { code: 200, body: { rows, counts: Object.fromEntries(NAMES.map((name) => [name, db[name].length])) } }
}

function load() {
  const makeBlob = (bytes, type) => ({
    bytes,
    getDataAsString: () => bytes.toString('utf8'),
    setContentType: (newType) => makeBlob(bytes, newType),
    type,
  })
  const makeFolder = (id) => ({
    getId: () => id,
    isTrashed: () => false,
    createFile: (blob) => {
      files.push({ name: blob.name, blob: breakFile ? makeBlob(gzipSync('hỏng')) : blob })
      const index = files.length - 1
      return { getId: () => index }
    },
    getFiles: () => {
      let i = 0
      return { hasNext: () => i < files.length, next: () => files[i++] }
    },
  })
  const format = (date, zone, pattern) => {
    const local = new Date(date.getTime() + 7 * 3600 * 1000)
    if (pattern === 'u') return String(local.getUTCDay() || 7)
    const text = local.toISOString()
    return pattern === 'yyyy-MM-dd' ? text.slice(0, 10) : text.slice(0, 19).replace('T', '_').replaceAll(':', '')
  }
  const trigger = (name) => ({ getHandlerFunction: () => name })
  const context = {
    console: { log() {} },
    Date: class extends Date {
      constructor(...args) {
        super(...(args.length ? args : [now]))
      }
    },
    UrlFetchApp: {
      fetch: (url, options) => {
        assert.equal(url, 'https://x.test/rest/v1/rpc/backup_rows')
        fetchCount++
        const custom = onFetch(fetchCount)
        const result = custom ?? answer(JSON.parse(options.payload))
        return { getResponseCode: () => result.code, getContentText: () => JSON.stringify(result.body) }
      },
    },
    Utilities: {
      sleep: () => sleeps++,
      formatDate: format,
      newBlob: (text) => makeBlob(Buffer.from(text)),
      gzip: (blob, name) => Object.assign(makeBlob(gzipSync(blob.bytes), 'application/x-gzip'), { name }),
      ungzip: (blob) => {
        assert.equal(blob.type, 'application/x-gzip') // Google bắt buộc đúng loại này
        return makeBlob(gunzipSync(blob.bytes))
      },
    },
    DriveApp: {
      createFolder: () => {
        folders.push(makeFolder(String(folders.length)))
        return folders.at(-1)
      },
      getFolderById: (id) => folders[id],
      getFileById: (index) => ({ getBlob: () => files[index].blob }),
      getStorageLimit: () => 15 * GB,
      getStorageUsed: () => 15 * GB - freeBytes,
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (name) => properties[name] ?? null,
        setProperty: (name, value) => (properties[name] = value),
      }),
    },
    MailApp: { sendEmail: (to, subject, body) => emails.push(`${to} ${subject}\n${body}`) },
    ScriptApp: {
      getProjectTriggers: () => [...triggers],
      deleteTrigger: (item) => triggers.splice(triggers.indexOf(item), 1),
      newTrigger: (name) => {
        const builder = { create: () => triggers.push(trigger(name)) }
        for (const method of ['timeBased', 'everyDays', 'atHour', 'inTimezone']) builder[method] = () => builder
        return builder
      },
    },
  }
  vm.runInNewContext(code, context)
  return context
}

const readFile = (index) => JSON.parse(gunzipSync(files[index].blob.bytes).toString('utf8'))

test('đủ dữ liệu: có file mới đọc lại được, không gửi email', () => {
  load().dailyBackup()
  assert.equal(files.length, 1)
  assert.match(files[0].name, /^dayseye-2026-12-26_030000\.json\.gz$/)
  assert.deepEqual(readFile(0).tables, db)
  assert.deepEqual(emails, [])
})

test('chạy setup hai lần: một lịch, một thư mục, mỗi lần một file', () => {
  load().setup()
  load().setup()
  assert.equal(triggers.length, 1)
  assert.equal(folders.length, 1)
  assert.equal(files.length, 2)
})

test('thiếu cấu hình thì setup báo rõ tên mục còn thiếu', () => {
  delete properties.BACKUP_TOKEN
  assert.throws(() => load().setup(), /BACKUP_TOKEN/)
  assert.equal(triggers.length, 0)
})

test('hơn 500 dòng: tải nhiều lần, đủ và không trùng', () => {
  addEntries(1200)
  load().dailyBackup()
  const { entries } = readFile(0).tables
  assert.equal(entries.length, 1203)
  assert.equal(new Set(entries.map((entry) => entry.id)).size, 1203)
})

test('đúng 500 dòng', () => {
  addEntries(497)
  load().dailyBackup()
  assert.equal(readFile(0).tables.entries.length, 500)
})

test('có người viết bài đúng lúc tải: thử lại và lấy đủ', () => {
  onFetch = (count) => {
    if (count === 5) addEntries(1)
  }
  load().dailyBackup()
  assert.equal(sleeps, 1)
  assert.equal(readFile(0).tables.entries.length, 4)
  assert.deepEqual(emails, [])
})

test('luôn thiếu dòng: thử đúng 3 lần, không tạo file, gửi email', () => {
  onFetch = () => ({ code: 200, body: { rows: [], counts: Object.fromEntries(NAMES.map((name) => [name, 2])) } })
  assert.throws(() => load().dailyBackup(), /tải được 0 dòng/)
  assert.equal(fetchCount, 3)
  assert.equal(files.length, 0)
  assert.equal(emails.length, 1)
})

test('mất mạng: gửi email báo lỗi, không lộ mã bí mật', () => {
  onFetch = () => {
    throw new Error('Address unavailable')
  }
  assert.throws(() => load().dailyBackup(), /Address unavailable/)
  assert.equal(emails.length, 1)
  assert.doesNotMatch(emails[0], /mat-ma/)
})

test('sai mã: gửi email nói rõ lý do', () => {
  properties.BACKUP_TOKEN = 'sai'
  assert.throws(() => load().dailyBackup(), /BACKUP_TOKEN/)
  assert.equal(emails.length, 1)
})

test('file trên Drive bị hỏng: báo lỗi, không tính là thành công', () => {
  breakFile = true
  assert.throws(() => load().dailyBackup(), /không khớp/)
  assert.equal(properties.LAST_SUCCESS, undefined)
  assert.equal(emails.length, 1)
})

test('số bài giảm hơn 20% thì gửi email, giảm đúng 20% thì không', () => {
  addEntries(7)
  load().dailyBackup()
  db.entries.length = 8
  load().dailyBackup()
  assert.equal(emails.length, 0)
  db.entries.length = 6
  load().dailyBackup()
  assert.equal(emails.length, 1)
  assert.match(emails[0], /có 8 bài, lần này còn 6 bài/)
  assert.equal(files.length, 3)
})

test('Drive còn dưới 2 GB thì gửi email', () => {
  freeBytes = 1.9 * GB
  load().dailyBackup()
  assert.match(emails[0], /1\.9 GB/)
})

test('sáng thứ Hai: đúng một email, không có nội dung nhật ký, vẫn gửi khi đêm đó bị lỗi', () => {
  now = '2026-12-27T20:00:00Z' // 3 giờ sáng thứ Hai ở Hà Nội
  load().dailyBackup()
  load().dailyBackup()
  assert.equal(emails.length, 1)
  assert.match(emails[0], /Số file sao lưu: 1\nSố bài nhật ký: 3/)
  assert.doesNotMatch(emails[0], /Tiếng Việt/)

  now = '2027-01-03T20:00:00Z'
  properties.BACKUP_TOKEN = 'sai'
  assert.throws(() => load().dailyBackup())
  assert.equal(emails.length, 3) // một email báo lỗi, một email thứ Hai
})
