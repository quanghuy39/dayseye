// Kiểm tra khôi phục file sao lưu .json.gz trên Supabase trong Docker.
// Chạy: npm run test:restore -- backups/ten-file.json.gz [file2.json.gz ...]
// CHỈ chạy khi địa chỉ Supabase là localhost hoặc 127.0.0.1. Không đụng dự án thật.
// Không in email, mật khẩu, khóa hay nội dung nhật ký ra màn hình.
import { execFileSync, execSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { createClient } from '@supabase/supabase-js'

const ALL_TABLES = [
  'app_settings',
  'profiles',
  'user_keys',
  'characters',
  'seed_log',
  'garden_items',
  'categories',
  'moods',
  'entries',
  'answers',
  'letters',
  'letter_contents',
  'drafts',
  'note_kinds',
  'notes',
  'achievements',
]
const OPTIONAL_OLD_TABLES = new Set([
  'user_keys',
  'drafts',
  'characters',
  'seed_log',
  'garden_items',
  'note_kinds',
  'notes',
  'achievements',
])
const TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}/

const files = process.argv.slice(2)
if (files.length === 0) {
  console.error('Cách dùng: npm run test:restore -- <file .json.gz> [file2.json.gz ...]')
  process.exit(1)
}

function readDocker() {
  let status
  try {
    const output = execSync('npx supabase status --output json', { encoding: 'utf8', stdio: 'pipe' })
    status = JSON.parse(output.slice(output.indexOf('{')))
  } catch {
    console.error('Supabase trong Docker chưa chạy. Hãy bật Docker và chạy lệnh supabase start trong CLAUDE.md.')
    process.exit(1)
  }
  const hostname = new URL(status.API_URL).hostname
  if (!['localhost', '127.0.0.1'].includes(hostname)) {
    console.error(`Từ chối chạy: địa chỉ Supabase (${hostname}) không phải localhost hoặc 127.0.0.1.`)
    process.exit(1)
  }
  return { url: status.API_URL, key: status.PUBLISHABLE_KEY ?? status.ANON_KEY }
}

const docker = readDocker()
const sqlDir = mkdtempSync(join(tmpdir(), 'dayseye-check-restore-'))

function runSql(sql) {
  const sqlFile = join(sqlDir, 'query.sql')
  writeFileSync(sqlFile, sql, 'utf8')
  const output = execSync(`npx supabase db query --output-format json --file "${sqlFile}"`, {
    encoding: 'utf8',
    stdio: 'pipe',
    maxBuffer: 1e8,
  })
  const start = output.indexOf('{')
  return start === -1 ? [] : (JSON.parse(output.slice(start)).rows ?? [])
}

function sqlLiteral(value) {
  return `'${String(value).replaceAll("'", "''")}'`
}

function connect() {
  return createClient(docker.url, docker.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

function todayVN() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())
}

// So sánh hai giá trị cột: xử lý ngày giờ (UTC vs +00:00 vs ms) và object/array jsonb.
function valuesEqual(expected, actual, columnName) {
  if (expected === actual) return true
  if (expected === null || expected === undefined || actual === null || actual === undefined) {
    return expected === actual
  }
  if (typeof expected === 'string' && typeof actual === 'string' && (columnName.endsWith('_at') || (TIMESTAMP_RE.test(expected) && TIMESTAMP_RE.test(actual)))) {
    const t1 = Date.parse(expected)
    const t2 = Date.parse(actual)
    if (Number.isFinite(t1) && Number.isFinite(t2)) return t1 === t2
  }
  if (typeof expected === 'object' && typeof actual === 'object') {
    if (Array.isArray(expected) !== Array.isArray(actual)) return false
    if (Array.isArray(expected)) {
      if (expected.length !== actual.length) return false
      return expected.every((v, i) => valuesEqual(v, actual[i], columnName))
    }
    const keysA = Object.keys(expected)
    const keysB = Object.keys(actual)
    if (keysA.length !== keysB.length) return false
    return keysA.every((k) => Object.hasOwn(actual, k) && valuesEqual(expected[k], actual[k], k))
  }
  return false
}

// Chạy restore.mjs và ẩn toàn bộ stdout/stderr để không bao giờ lộ email.
function runRestore(file) {
  try {
    const stdout = execFileSync(process.execPath, ['scripts/backup/restore.mjs', file], {
      encoding: 'utf8',
      stdio: 'pipe',
      maxBuffer: 1e8,
    })
    return { status: 0, stdout, stderr: '' }
  } catch (error) {
    return {
      status: error.status ?? 1,
      stdout: error.stdout?.toString?.() ?? '',
      stderr: error.stderr?.toString?.() ?? error.message ?? '',
    }
  }
}

// Lấy toàn bộ dòng của một bảng qua API công khai, có phân trang > 1.000 dòng.
async function fetchAllRows(client, table, orderCol = 'id') {
  const rows = []
  const pageSize = 1000
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client
      .from(table)
      .select('*')
      .order(orderCol, { ascending: true })
      .range(from, from + pageSize - 1)
    if (error) throw new Error(`Lỗi đọc ${table} qua API: ${error.message}`)
    rows.push(...data)
    if (data.length < pageSize) break
  }
  return rows
}

function readAllDbRows(newIds) {
  const idList = newIds.map(sqlLiteral).join(',')
  const parts = ALL_TABLES.map((table) => {
    if (table === 'app_settings') {
      return `'${table}', coalesce((select jsonb_agg(row_to_json(t) order by id) from public.app_settings t), '[]'::jsonb)`
    }
    if (table === 'profiles') {
      return `'${table}', coalesce((select jsonb_agg(row_to_json(t) order by id) from public.profiles t where t.id in (${idList})), '[]'::jsonb)`
    }
    const orderCol = table === 'letter_contents' ? 'letter_id' : 'id'
    return `'${table}', coalesce((select jsonb_agg(row_to_json(t) order by ${orderCol}) from public.${table} t where t.user_id in (${idList})), '[]'::jsonb)`
  })
  const rows = runSql(`select jsonb_build_object(${parts.join(', ')}) as data`)
  return rows[0]?.data ?? {}
}

function countUserRows(newIds) {
  const idList = newIds.map(sqlLiteral).join(',')
  const parts = ALL_TABLES.map((table) => {
    if (table === 'app_settings') return `'${table}', (select count(*)::int from public.app_settings)`
    if (table === 'profiles') return `'${table}', (select count(*)::int from public.profiles where id in (${idList}))`
    return `'${table}', (select count(*)::int from public.${table} where user_id in (${idList}))`
  })
  return runSql(`select jsonb_build_object(${parts.join(', ')}) as c`)[0]?.c ?? {}
}

function restoreAppSettings(savedSettings) {
  runSql('delete from public.app_settings')
  for (const row of savedSettings) {
    const json = sqlLiteral(JSON.stringify(row))
    runSql(`insert into public.app_settings select * from jsonb_populate_record(null::public.app_settings, ${json}::jsonb)`)
  }
}

async function checkFile(file, savedSettings) {
  const label = basename(file)
  const raw = gunzipSync(readFileSync(file)).toString('utf8')
  const backup = JSON.parse(raw)
  if (backup.app !== 'dayseye' || backup.format !== 1) {
    throw new Error(`${label}: không phải file sao lưu hợp lệ của dayseye`)
  }

  console.log(`\n=== Kiểm tra file: ${label} ===`)
  console.log(`Số dòng trong file (${ALL_TABLES.filter((t) => backup.tables[t]).length}/${ALL_TABLES.length} bảng):`)
  console.table(
    Object.fromEntries(
      ALL_TABLES.map((t) => [t, { 'Có bảng': Boolean(backup.tables[t]), 'Số dòng': backup.tables[t]?.length ?? backup.counts?.[t] ?? 0 }]),
    ),
  )

  const profiles = backup.tables.profiles ?? []
  if (profiles.length === 0) {
    console.log('LỖI: file không có tài khoản nào trong bảng profiles.')
    return false
  }

  const users = [] // { oldId, newId, email, password }
  const idMap = new Map()
  let passed = true

  try {
    // 1. Tạo tài khoản trống trong Docker cho mọi email trong file.
    for (let i = 0; i < profiles.length; i++) {
      const p = profiles[i]
      const email = p.email
      const password = randomBytes(16).toString('hex')
      runSql(`delete from auth.users where lower(email) = lower(${sqlLiteral(email)})`)
      const client = connect()
      let data
      let error
      for (let attempt = 1; attempt <= 3; attempt++) {
        const res = await client.auth.signUp({
          email,
          password,
          options: { data: { display_name: p.display_name || 'Thử' } },
        })
        data = res.data
        error = res.error
        if (!error || !/fetch failed/i.test(error.message)) break
        await new Promise((r) => setTimeout(r, 800))
      }
      if (error || !data?.user) {
        throw new Error(`Không tạo được tài khoản trống #${i + 1} trong Docker: ${error?.message ?? 'không có user'}`)
      }
      const info = { oldId: p.id, newId: data.user.id, email, password }
      users.push(info)
      idMap.set(p.id, data.user.id)
    }
    const newIds = users.map((u) => u.newId)
    console.log(`ĐẠT  1. Tạo ${users.length} tài khoản trống trong Docker`)

    // 2. Chạy restore lần 1.
    const r1 = runRestore(file)
    if (r1.status !== 0 || r1.stdout.includes('không được khôi phục')) {
      console.log(`LỖI  2. restore.mjs lần 1 thất bại (mã thoát ${r1.status})`)
      return false
    }
    console.log('ĐẠT  2. Chạy restore.mjs lần 1: mọi tài khoản đều "đã khôi phục"')

    // 3. Kiểm tra độc lập từng bảng, từng dòng, từng cột có trong file.
    const allDbRows = readAllDbRows(newIds)
    for (const table of ALL_TABLES) {
      const fileRows = backup.tables[table]
      const dbRows = allDbRows[table] ?? []
      if (!fileRows) {
        // File cũ chưa có note_kinds thì giữ lại 3 loại mặc định cho mỗi tài khoản mới.
        if (table === 'note_kinds' && dbRows.length === users.length * 3) {
          console.log(`ĐẠT  3. Bảng note_kinds (file cũ chưa có): giữ ${dbRows.length} loại mặc định`)
        } else if (OPTIONAL_OLD_TABLES.has(table) && dbRows.length === 0) {
          console.log(`ĐẠT  3. Bảng ${table} (file cũ chưa có): 0 dòng trong DB`)
        } else {
          console.log(`LỖI  3. Bảng ${table} (file cũ chưa có) nhưng DB có ${dbRows.length} dòng`)
          passed = false
        }
        continue
      }

      if (dbRows.length !== fileRows.length) {
        console.log(`LỖI  3. Bảng ${table} lệch số dòng: file=${fileRows.length}, db=${dbRows.length}`)
        passed = false
        continue
      }

      const keyCol = table === 'letter_contents' ? 'letter_id' : 'id'
      const dbByKey = new Map()
      for (const row of dbRows) dbByKey.set(String(row[keyCol]), row)

      let tableOk = true
      for (let idx = 0; idx < fileRows.length; idx++) {
        const expected = fileRows[idx]
        let expectedKey = String(expected[keyCol])
        if (table === 'profiles') expectedKey = idMap.get(expected.id) ?? expectedKey
        const actual = dbByKey.get(expectedKey)
        if (!actual) {
          console.log(`LỖI  3. Bảng ${table}: thiếu dòng #${idx + 1} trong DB`)
          tableOk = false
          passed = false
          break
        }

        for (const col of Object.keys(expected)) {
          if (table === 'profiles' && col === 'email') continue
          let expVal = expected[col]
          if (table === 'profiles' && col === 'id') expVal = idMap.get(expVal)
          if (col === 'user_id') expVal = idMap.get(expVal)
          if (!valuesEqual(expVal, actual[col], col)) {
            console.log(`LỖI  3. Bảng ${table}: lệch cột "${col}" ở dòng #${idx + 1}`)
            tableOk = false
            passed = false
            break
          }
        }
        if (!tableOk) break
      }
      if (tableOk) {
        console.log(`ĐẠT  3. Bảng ${table}: khớp đủ ${fileRows.length} dòng, từng cột`)
      }
    }

    if (!passed) return false

    // 4. Đăng nhập từng tài khoản qua API như người dùng thật.
    const today = todayVN()
    const clients = []
    for (let i = 0; i < users.length; i++) {
      const u = users[i]
      const client = connect()
      let error
      for (let attempt = 1; attempt <= 3; attempt++) {
        const res = await client.auth.signInWithPassword({ email: u.email, password: u.password })
        error = res.error
        if (!error || !/fetch failed/i.test(error.message)) break
        await new Promise((r) => setTimeout(r, 800))
      }
      if (error) {
        console.log(`LỖI  4. Đăng nhập tài khoản #${i + 1} thất bại: ${error.message}`)
        return false
      }
      clients.push({ ...u, client })

      const entries = await fetchAllRows(client, 'entries')
      const answers = await fetchAllRows(client, 'answers')
      const letters = await fetchAllRows(client, 'letters')

      const expEntries = (backup.tables.entries ?? []).filter((r) => r.user_id === u.oldId).length
      const expAnswers = (backup.tables.answers ?? []).filter((r) => r.user_id === u.oldId).length
      const expLetters = (backup.tables.letters ?? []).filter((r) => r.user_id === u.oldId).length

      if (entries.length !== expEntries || answers.length !== expAnswers || letters.length !== expLetters) {
        console.log(`LỖI  4. Tài khoản #${i + 1} đọc qua API sai số lượng (entries ${entries.length}/${expEntries}, answers ${answers.length}/${expAnswers}, letters ${letters.length}/${expLetters})`)
        return false
      }

      if (
        entries.some((r) => r.user_id !== u.newId) ||
        answers.some((r) => r.user_id !== u.newId) ||
        letters.some((r) => r.user_id !== u.newId)
      ) {
        console.log(`LỖI  4. Tài khoản #${i + 1} đọc được dữ liệu của người khác`)
        return false
      }

      const sealedFuture = letters.filter((l) => !l.deleted_at && l.open_date > today)
      for (const letter of sealedFuture) {
        const { data: contentRows, error: contentErr } = await client
          .from('letter_contents')
          .select('letter_id, content')
          .eq('letter_id', letter.id)
        if (contentErr || contentRows.length > 0) {
          console.log(`LỖI  4. Tài khoản #${i + 1} đọc được nội dung thư chưa đến ngày`)
          return false
        }
      }
    }

    // Kiểm tra chéo giữa 2 tài khoản nếu file có >= 2 người.
    if (clients.length >= 2) {
      const first = clients[0]
      const second = clients[1]
      const otherEntry = (backup.tables.entries ?? []).find((r) => r.user_id === second.oldId)
      if (otherEntry) {
        const { data } = await first.client.from('entries').select('id').eq('id', otherEntry.id)
        if (data && data.length > 0) {
          console.log('LỖI  4. Tài khoản #1 đọc được bài của tài khoản #2 theo id')
          return false
        }
      }
    }
    console.log(`ĐẠT  4. Đăng nhập API & phân quyền cho ${clients.length} tài khoản: đủ số lượng, cách ly người dùng, khóa thư chưa đến ngày`)

    // 5. Sau khôi phục: viết bài mới, sửa, xóa, khôi phục; collect_seeds gọi 2 lần.
    // Nếu tài khoản trong file đã bật khóa (có user_keys), bài thử dùng định dạng enc1: để khớp trigger.
    const tester = clients[0].client
    const testerHasKey = (backup.tables.user_keys ?? []).some((k) => k.user_id === clients[0].oldId)
    const testTitle = testerHasKey ? 'enc1:00000000-0000-0000-0000-000000000000:dGVzdA==' : '[test:restore] Bài thử'
    const testEdited = testerHasKey ? 'enc1:00000000-0000-0000-0000-000000000000:ZWRpdGVk' : '[test:restore] Đã sửa'
    const testBody = testerHasKey ? 'enc1:00000000-0000-0000-0000-000000000000:Ym9keQ==' : 'nội dung thử'
    const testBody2 = testerHasKey ? 'enc1:00000000-0000-0000-0000-000000000000:Ym9keTI=' : 'nội dung đã sửa'
    const { data: cats, error: catErr } = await tester.from('categories').select('id').limit(1)
    if (catErr || !cats?.length) {
      console.log('LỖI  5. Không tìm thấy loại nhật ký để thử viết bài mới')
      return false
    }
    const { data: created, error: createErr } = await tester
      .from('entries')
      .insert({ category_id: cats[0].id, title: testTitle, content_text: testBody })
      .select()
      .single()
    if (createErr || !created || created.published_at !== null) {
      console.log(`LỖI  5. Tạo bài nháp sau khôi phục thất bại: ${createErr?.message ?? 'published_at không null'}`)
      return false
    }
    const { data: published, error: pubErr } = await tester
      .from('entries')
      .update({ status: 'done' })
      .eq('id', created.id)
      .select()
      .single()
    if (pubErr || !published?.published_at) {
      console.log(`LỖI  5. Hoàn thành bài không tự điền published_at: ${pubErr?.message ?? 'trigger chưa chạy'}`)
      return false
    }
    const { data: edited, error: editErr } = await tester
      .from('entries')
      .update({ title: testEdited, content_text: testBody2 })
      .eq('id', created.id)
      .select()
      .single()
    if (editErr || edited.published_at !== published.published_at || edited.title !== testEdited) {
      console.log(`LỖI  5. Sửa bài sau khôi phục lỗi hoặc đổi published_at: ${editErr?.message ?? ''}`)
      return false
    }
    const { error: trashErr } = await tester.rpc('trash_entry', { p_id: created.id })
    if (trashErr) {
      console.log(`LỖI  5. Xóa bài (trash_entry) lỗi: ${trashErr.message}`)
      return false
    }
    const { data: trashed } = await tester.from('entries').select('deleted_at').eq('id', created.id).single()
    if (!trashed?.deleted_at) {
      console.log('LỖI  5. Bài đã xóa nhưng deleted_at vẫn trống')
      return false
    }
    const { error: resErr } = await tester.rpc('restore_entry', { p_id: created.id })
    if (resErr) {
      console.log(`LỖI  5. Khôi phục bài (restore_entry) lỗi: ${resErr.message}`)
      return false
    }
    const { data: restored } = await tester.from('entries').select('deleted_at').eq('id', created.id).single()
    if (restored?.deleted_at !== null) {
      console.log('LỖI  5. Khôi phục bài nhưng deleted_at chưa về null')
      return false
    }

    const { data: seed1, error: s1Err } = await tester.rpc('collect_seeds')
    const { data: seed2, error: s2Err } = await tester.rpc('collect_seeds')
    if (s1Err || s2Err) {
      console.log(`LỖI  5. collect_seeds lỗi: ${s1Err?.message ?? s2Err?.message}`)
      return false
    }
    if (seed2.total !== seed1.total || (seed2.added?.length ?? 0) !== 0) {
      console.log('LỖI  5. collect_seeds gọi lần 2 vẫn cộng thêm hạt')
      return false
    }
    console.log('ĐẠT  5. Viết/sửa/xóa/khôi phục bài, trigger và collect_seeds (gọi 2 lần) chạy đúng')

    // 6. Chạy restore lần 2: phải báo "tài khoản đã có dữ liệu" và không đổi dữ liệu.
    const beforeSecond = countUserRows(newIds)
    const r2 = runRestore(file)
    const afterSecond = countUserRows(newIds)
    if (r2.status !== 2 || !r2.stdout.includes('tài khoản đã có dữ liệu')) {
      console.log(`LỖI  6. restore.mjs lần 2 không báo "tài khoản đã có dữ liệu" (mã thoát ${r2.status})`)
      return false
    }
    if (JSON.stringify(beforeSecond) !== JSON.stringify(afterSecond)) {
      console.log('LỖI  6. restore.mjs lần 2 đã làm thay đổi số dòng trong DB')
      return false
    }
    console.log('ĐẠT  6. Chạy restore lần 2 báo "tài khoản đã có dữ liệu", dữ liệu không đổi')

    // 6b. Kiểm tra tài khoản mới nhưng đã tự thêm 1 cảm xúc (10 cảm xúc, 0 bài) vẫn bị coi là "đã có dữ liệu".
    const sampleUser = users[0]
    runSql(`delete from auth.users where id = ${sqlLiteral(sampleUser.newId)}`)
    const freshClient = connect()
    const freshPassword = randomBytes(16).toString('hex')
    const { data: freshSignUp, error: freshErr } = await freshClient.auth.signUp({
      email: sampleUser.email,
      password: freshPassword,
      options: { data: { display_name: 'Thử' } },
    })
    if (freshErr || !freshSignUp?.user) {
      console.log(`LỖI  6b. Không tạo lại được tài khoản mới tinh để thử thêm cảm xúc: ${freshErr?.message ?? ''}`)
      return false
    }
    sampleUser.newId = freshSignUp.user.id
    const { error: addMoodErr } = await freshClient.from('moods').insert({
      name: 'Cảm xúc thử',
      flower: 'cuc',
      color: '#FDBB2E',
      face: 'cuoi',
      position: 10,
    })
    if (addMoodErr) {
      console.log(`LỖI  6b. Không thêm được cảm xúc thứ 10: ${addMoodErr.message}`)
      return false
    }
    const beforeMoodSkip = countUserRows([sampleUser.newId])
    const r3 = runRestore(file)
    const afterMoodSkip = countUserRows([sampleUser.newId])
    if (r3.status !== 2 || !r3.stdout.includes('tài khoản đã có dữ liệu')) {
      console.log(`LỖI  6b. Tài khoản có 10 cảm xúc không bị bỏ qua (mã thoát ${r3.status})`)
      return false
    }
    if (afterMoodSkip.moods !== 10 || afterMoodSkip.entries !== 0 || JSON.stringify(beforeMoodSkip) !== JSON.stringify(afterMoodSkip)) {
      console.log('LỖI  6b. Tài khoản có 10 cảm xúc bị ghi đè dữ liệu khi restore')
      return false
    }
    console.log('ĐẠT  6b. Tài khoản mới đã thêm cảm xúc thứ 10 vẫn bị bỏ qua ("tài khoản đã có dữ liệu"), không bị ghi đè')

    return true
  } finally {
    // 7. Luôn xóa tài khoản đã tạo, bảng tạm và trả lại app_settings ban đầu.
    if (users.length > 0) {
      const idList = users.map((u) => sqlLiteral(u.newId)).join(',')
      try {
        runSql(`delete from auth.users where id in (${idList})`)
      } catch (e) {
        console.log(`CHÚ Ý: dọn tài khoản tạm lỗi: ${e.message}`)
      }
    }
    try {
      runSql('drop schema if exists restore_tmp cascade')
    } catch {
      // ignore
    }
    try {
      restoreAppSettings(savedSettings)
    } catch (e) {
      console.log(`CHÚ Ý: trả lại app_settings lỗi: ${e.message}`)
    }
    console.log('ĐẠT  7. Đã dọn tài khoản thử, bảng tạm và trả lại app_settings')
  }
}

const savedSettings = runSql('select row_to_json(t) as r from public.app_settings t order by id').map((x) => x.r)
let allOk = true
try {
  for (const file of files) {
    const ok = await checkFile(file, savedSettings)
    if (!ok) allOk = false
  }
} finally {
  rmSync(sqlDir, { recursive: true, force: true })
}

if (!allOk) {
  console.error('\nKẾT QUẢ: CÓ LỖI KHI KIỂM TRA KHÔI PHỤC.')
  process.exit(1)
}
console.log(`\nKẾT QUẢ: ĐẠT TẤT CẢ (${files.length} file).`)
