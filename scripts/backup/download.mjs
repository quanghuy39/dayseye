// Tải một bản sao lưu về thư mục backups/ trên máy. Chạy: npm run backup
// Cùng định dạng file với bản trên Google Drive (scripts/backup/Code.gs), nên khôi phục giống nhau.
// File có nội dung nhật ký của mọi người: không mở nơi công cộng, không gửi cho ai.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
import { createClient } from '@supabase/supabase-js'

const TABLES = ['profiles', 'user_keys', 'characters', 'seed_log', 'garden_items', 'categories', 'moods', 'entries', 'answers', 'letters', 'letter_contents', 'drafts', 'note_kinds', 'notes', 'achievements', 'app_settings']
const { VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, BACKUP_TOKEN } = process.env
if (!BACKUP_TOKEN) throw new Error('Chưa có BACKUP_TOKEN trong .env.local')
const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } })

async function downloadAll() {
  const tables = {}
  let counts = null
  for (const table of TABLES) {
    // Database bản cũ chưa có bảng mới (ví dụ user_keys trước khi đẩy migration): bỏ qua nếu server không liệt kê trong counts.
    if (counts && !Object.hasOwn(counts, table)) continue
    const key = table === 'letter_contents' ? 'letter_id' : 'id'
    const rows = []
    let page
    do {
      const after = rows.length > 0 ? String(rows.at(-1)[key]) : null
      const { data, error } = await supabase.rpc('backup_rows', { p_token: BACKUP_TOKEN, p_table: table, p_after: after })
      if (error) throw new Error(`Không tải được bảng ${table}: ${error.message}`)
      page = data
      // Số dòng đổi giữa chừng nghĩa là có người đang viết.
      if (counts && JSON.stringify(counts) !== JSON.stringify(page.counts)) throw new Error('Dữ liệu thay đổi trong lúc tải')
      counts = page.counts
      rows.push(...page.rows)
    } while (page.rows.length > 0 && rows.length < counts[table])
    if (rows.length !== counts[table]) throw new Error(`Bảng ${table} thiếu dòng: ${rows.length}/${counts[table]}`)
    tables[table] = rows
  }
  return { app: 'dayseye', format: 1, created_at: new Date().toISOString(), counts, tables }
}

let data
for (let attempt = 1; !data; attempt++) {
  try {
    data = await downloadAll()
  } catch (error) {
    if (attempt === 3) throw error
    console.log(`${error.message}. Thử lại sau 5 giây…`)
    await new Promise((resolve) => setTimeout(resolve, 5000))
  }
}

// Tên file theo giờ Hà Nội, ví dụ dayseye-2026-12-25_210500.json.gz
const time = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).replace(' ', '_').replaceAll(':', '')
const file = `backups/dayseye-${time}.json.gz`
const text = JSON.stringify(data)
mkdirSync('backups', { recursive: true })
writeFileSync(file, gzipSync(text), { flag: 'wx' }) // wx: đã có file cùng tên thì báo lỗi, không ghi đè
if (gunzipSync(readFileSync(file)).toString('utf8') !== text) throw new Error(`Đọc lại ${file} không khớp`)

console.log(`Đã lưu ${file}`)
console.table(data.counts)
