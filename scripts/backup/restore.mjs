// Khôi phục dữ liệu từ một file sao lưu .json.gz vào database đã chạy đủ migration.
//   Vào Supabase trong Docker:   npm run restore -- backups/ten-file.json.gz
//   Vào một dự án Supabase thật: npm run restore -- backups/ten-file.json.gz <mã dự án>
// Mọi người phải đăng ký lại bằng email cũ trước. Hướng dẫn đủ các bước: docs/huong-dan-sao-luu.md
import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'

const CHUNK_SIZE = 500_000 // số ký tự tối đa mỗi lần gửi

const [file, projectRef] = process.argv.slice(2)
if (!file || (projectRef && !/^[a-z]{20}$/.test(projectRef))) {
  console.error('Cách dùng: npm run restore -- <file .json.gz> [mã dự án Supabase gồm 20 chữ cái]')
  process.exit(1)
}

const backup = JSON.parse(gunzipSync(readFileSync(file)).toString('utf8'))
if (backup.app !== 'dayseye' || backup.format !== 1) throw new Error('Đây không phải file sao lưu của dayseye')
// Bảng drafts có từ giai đoạn 4. File cũ hơn, hoặc file do bản Code.gs cũ tạo ra, không có bảng này.
if (!backup.tables.drafts) {
  if (backup.counts.drafts > 0) {
    console.log(`CHÚ Ý: file này thiếu ${backup.counts.drafts} bản nháp câu trả lời và thư, vì được tạo bằng bản Code.gs cũ.`)
  }
  backup.tables.drafts = []
  backup.counts.drafts = 0
}
// Bảng characters có từ giai đoạn 8, phần A. File cũ hơn không có bảng này.
if (!backup.tables.characters) {
  if (backup.counts.characters > 0) {
    console.log(`CHÚ Ý: file này thiếu ${backup.counts.characters} nhân vật đã mở khóa, vì được tạo bằng bản Code.gs cũ.`)
  }
  backup.tables.characters = []
  backup.counts.characters = 0
}
// Bảng seed_log, garden_items (giai đoạn 9A) và note_kinds, notes, achievements (giai đoạn 13).
// File cũ hơn không có các bảng này.
for (const [table, label] of [
  ['user_keys', 'chìa khóa nhật ký'],
  ['seed_log', 'dòng sổ hạt giống'],
  ['garden_items', 'đồ vườn và ao'],
  ['note_kinds', 'loại lời nhắc'],
  ['notes', 'lời nhắc'],
  ['achievements', 'thành tựu'],
]) {
  if (!backup.tables[table]) {
    if (backup.counts[table] > 0) {
      console.log(`CHÚ Ý: file này thiếu ${backup.counts[table]} ${label}, vì được tạo bằng bản Code.gs cũ.`)
    }
    backup.tables[table] = []
    backup.counts[table] = 0
  }
}
for (const [table, count] of Object.entries(backup.counts)) {
  if (backup.tables[table]?.length !== count) throw new Error(`File bị thiếu dòng ở bảng ${table}`)
}

const folder = mkdtempSync(join(tmpdir(), 'dayseye-'))

// Chạy một đoạn SQL bằng Supabase CLI. Ghi ra file tạm vì lệnh trên Windows không nhận được đoạn quá dài.
function runSql(sql) {
  const sqlFile = join(folder, 'lenh.sql')
  writeFileSync(sqlFile, sql)
  const target = projectRef ? `--remote=${projectRef} --yes` : ''
  try {
    const command = `npx supabase db query --output-format json --file "${sqlFile}" ${target}`
    const output = execSync(command, { encoding: 'utf8', stdio: 'pipe', maxBuffer: 1e8 })
    const start = output.indexOf('{')
    return start === -1 ? [] : (JSON.parse(output.slice(start)).rows ?? [])
  } catch (error) {
    throw new Error(`Supabase báo lỗi: ${error.stdout || error.stderr || error.message}`)
  }
}

// Chia các dòng thành từng phần nhỏ, mỗi phần không quá CHUNK_SIZE ký tự.
function makeChunks() {
  const chunks = []
  let current = []
  let size = 0
  for (const [table, rows] of Object.entries(backup.tables)) {
    for (const item of rows) {
      const line = JSON.stringify({ table_name: table, item })
      if (size + line.length > CHUNK_SIZE && current.length > 0) {
        chunks.push(current)
        current = []
        size = 0
      }
      current.push(line)
      size += line.length
    }
  }
  return [...chunks, current]
}

try {
  console.log(`Khôi phục bản sao lưu lúc ${backup.created_at} vào ${projectRef ? `dự án ${projectRef}` : 'Docker trên máy'}`)
  // Mỗi lần gửi chỉ được một câu lệnh, nên ba câu này nằm trong một khối do.
  runSql(`do $$ begin
    drop schema if exists restore_tmp cascade;
    create schema restore_tmp;
    create table restore_tmp.data (table_name text, item jsonb);
  end $$`)
  const chunks = makeChunks()
  for (const [index, chunk] of chunks.entries()) {
    const text = `[${chunk.join(',')}]`.replaceAll("'", "''") // trong SQL, dấu ' phải viết hai lần
    runSql(`insert into restore_tmp.data select * from
      jsonb_to_recordset('${text}'::jsonb) as t(table_name text, item jsonb);`)
    console.log(`Đã gửi phần ${index + 1}/${chunks.length}`)
  }

  runSql(readFileSync(new URL('restore.sql', import.meta.url), 'utf8'))

  const people = runSql('select old_id, email, result from restore_tmp.people order by email')
  const countOf = (table, id) => backup.tables[table].filter((row) => row.user_id === id).length
  console.table(people.map(({ old_id, email, result }) => ({
    'Email': email,
    'Kết quả': result,
    'Bài': countOf('entries', old_id),
    'Chìa': countOf('user_keys', old_id),
    'Câu trả lời': countOf('answers', old_id),
    'Thư': countOf('letters', old_id),
    'Nháp trả lời, thư': countOf('drafts', old_id),
    'Nhân vật': countOf('characters', old_id),
    'Sổ hạt': countOf('seed_log', old_id),
    'Đồ vườn/ao': countOf('garden_items', old_id),
    'Loại nhắc': countOf('note_kinds', old_id),
    'Lời nhắc': countOf('notes', old_id),
    'Thành tựu': countOf('achievements', old_id),
  })))
  const skipped = people.filter((person) => person.result !== 'đã khôi phục')
  if (skipped.length > 0) {
    console.log(`CHÚ Ý: ${skipped.length} người không được khôi phục trong lần chạy này, xem cột "Kết quả".`)
    console.log('Tài khoản đã có dữ liệu: bỏ qua để không đè lên bài đang có.')
    console.log('Người chưa đăng ký lại: nhờ họ đăng ký bằng đúng email cũ và chưa viết gì, rồi chạy lại lệnh này.')
    process.exitCode = 2
  } else {
    console.log('Đã khôi phục cho tất cả mọi người, từng dòng khớp với file.')
  }
} finally {
  try {
    runSql('drop schema if exists restore_tmp cascade') // bảng tạm có nội dung nhật ký nên phải dọn
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}
