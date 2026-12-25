// Tạo mã bí mật BACKUP_TOKEN trong .env.local (nếu chưa có) và ghi bản băm của nó vào database.
//   npm run backup:token                  ghi vào Supabase trong Docker
//   npm run backup:token -- <mã dự án>    ghi vào dự án Supabase thật
// Muốn đổi mã mới: xóa dòng BACKUP_TOKEN trong .env.local, chạy lại lệnh, rồi sửa mã trong Apps Script.
// Không in mã ra màn hình.
import { execSync } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { appendFileSync } from 'node:fs'

const projectRef = process.argv[2]
if (projectRef && !/^[a-z]{20}$/.test(projectRef)) throw new Error('Mã dự án Supabase gồm 20 chữ cái thường')

let token = process.env.BACKUP_TOKEN
if (!token) {
  token = randomBytes(32).toString('hex')
  appendFileSync('.env.local', `\n# Mã bí mật để lấy dữ liệu sao lưu. Ai có mã này đọc được nhật ký của mọi người.\nBACKUP_TOKEN=${token}\n`)
  console.log('Đã tạo BACKUP_TOKEN trong .env.local')
}

const hash = createHash('sha256').update(token).digest('hex')
const sql = `insert into public.backup_access (token_hash) values ('${hash}') on conflict (id) do update set token_hash = excluded.token_hash`
const target = projectRef ? `--remote=${projectRef} --yes` : ''
execSync(`npx supabase db query "${sql}" ${target}`, { stdio: 'pipe' })
console.log(`Đã ghi bản băm của mã vào ${projectRef ? `dự án ${projectRef}` : 'Docker trên máy'}`)
