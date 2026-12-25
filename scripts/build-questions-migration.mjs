// Đọc docs/cau-hoi-365.csv và tạo file migration nạp 365 câu hỏi.
// Chạy: node scripts/build-questions-migration.mjs
// Chỉ dùng một lần. Khi migration đã chạy lên Supabase thì không tạo lại file cũ.
import { readFileSync, writeFileSync } from 'node:fs'
import { parseCsv } from './csv.mjs'

const OUTPUT = 'supabase/migrations/20261225110300_questions.sql'

const rows = parseCsv(readFileSync('docs/cau-hoi-365.csv', 'utf8')).slice(1) // bỏ dòng tên cột
if (rows.length !== 365 || rows.some((row) => row.length !== 5)) {
  throw new Error(`File CSV phải có 365 dòng, mỗi dòng 5 cột. Đang có ${rows.length} dòng.`)
}

// Trong SQL, dấu nháy đơn nằm trong chữ phải viết thành hai dấu.
const quote = (text) => `'${text.replaceAll("'", "''")}'`

const values = rows.map(([position, ...texts]) => `  (${Number(position)}, ${texts.map(quote).join(', ')})`)

writeFileSync(
  OUTPUT,
  `-- File 4/4: nạp 365 câu hỏi. Tạo tự động từ docs/cau-hoi-365.csv, không sửa tay.
insert into public.questions (position, topic, level, text, follow_up) values
${values.join(',\n')};
`,
)
console.log(`Đã tạo ${OUTPUT} với ${rows.length} câu`)
