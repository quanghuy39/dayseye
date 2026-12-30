// Đặt lại mật khẩu cho người quên mật khẩu: tạo mật khẩu tạm và đăng xuất mọi thiết bị của người đó.
//   npm run reset-password -- <email>             làm trên dự án Supabase thật
//   npm run reset-password -- <email> --docker    thử trên Supabase trong Docker
// Bài viết, câu trả lời và thư không bị đụng tới.
// Thiết bị đang mở web còn dùng được khóa đã cấp cho tới khi hết hạn, nên bị đăng xuất chậm nhất sau 1 giờ.
import { execSync } from 'node:child_process'
import { randomInt } from 'node:crypto'
import { createInterface } from 'node:readline/promises'

const PASSWORD_LENGTH = 12
// Bỏ các ký tự dễ nhầm: 0 O o, 1 l I i. Không có dấu nháy, nên đưa vào câu SQL được.
const PASSWORD_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
// Chỉ nhận các ký tự này, để không ai chèn được lệnh SQL vào chỗ của email.
const EMAIL_PATTERN = /^[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/

function stop(message) {
  console.error(message)
  process.exit(1)
}

// Chạy một câu SQL bằng Supabase CLI. Câu SQL đi qua input, không nằm trên dòng lệnh, vì có thể chứa mật khẩu.
function runSql(sql, options = '') {
  const command = `npx supabase db query --output-format json ${target} ${options}`
  const output = execSync(command, { input: sql, encoding: 'utf8', stdio: 'pipe' })
  return JSON.parse(output.slice(output.indexOf('{'))).rows
}

function makePassword() {
  let password = ''
  while (password.length < PASSWORD_LENGTH) password += PASSWORD_LETTERS[randomInt(PASSWORD_LETTERS.length)]
  return password
}

// 1. Đọc email và nơi chạy
const isDocker = process.argv.includes('--docker')
const words = process.argv.slice(2).filter((word) => word !== '--docker')
const email = words[0]?.toLowerCase() ?? ''
if (words.length !== 1) stop('Cách dùng: npm run reset-password -- <email>')
if (!EMAIL_PATTERN.test(email)) stop('Email không đúng dạng. Chưa đổi gì.')

const projectRef = process.env.VITE_SUPABASE_URL?.match(/^https:\/\/([a-z]{20})\.supabase\.co\/?$/)?.[1]
if (!isDocker && !projectRef) stop('Không đọc được mã dự án từ VITE_SUPABASE_URL trong .env.local. Chưa đổi gì.')
const target = isDocker ? '' : `--remote=${projectRef} --yes`

// 2. Tìm người dùng
let person
try {
  const people = runSql(
    `select u.id, u.email, p.display_name from auth.users u
     left join public.profiles p on p.id = u.id where u.email = '${email}'`,
    '--read-only',
  )
  person = people[0]
} catch {
  stop('Không kết nối được Supabase. Kiểm tra mạng, hoặc Docker nếu đang thử. Chưa đổi gì.')
}
if (!person) stop(`Không có tài khoản nào dùng email ${email}. Chưa đổi gì.`)

// 3. Hỏi lại cho chắc
console.log(`Nơi chạy: ${isDocker ? 'Docker trên máy' : 'dự án thật'}`)
console.log(`Tên:      ${person.display_name}`)
console.log(`Email:    ${person.email}`)
console.log('Mật khẩu cũ sẽ không dùng được nữa, mọi thiết bị của người này bị đăng xuất, chậm nhất sau 1 giờ.')
const terminal = createInterface({ input: process.stdin, output: process.stdout })
const answer = await terminal.question('Gõ "dong y" để làm tiếp: ')
terminal.close()
if (answer.trim() !== 'dong y') stop('Đã dừng. Chưa đổi gì.')

// 4. Đổi mật khẩu và đăng xuất. Cả hai nằm trong một câu SQL, nên có lỗi thì không phần nào được ghi.
// crypt + gen_salt('bf') tạo dạng băm bcrypt, giống cách Supabase tự lưu mật khẩu.
const password = makePassword()
let changedCount = 0
try {
  const rows = runSql(`
    with changed as (
      update auth.users
      set encrypted_password = extensions.crypt('${password}', extensions.gen_salt('bf', 10)), updated_at = now()
      where id = '${person.id}'
      returning id
    ), signed_out as (
      delete from auth.sessions where user_id in (select id from changed)
    )
    select count(*)::int as changed_count from changed`)
  changedCount = rows[0].changed_count
} catch {
  // Không in lỗi gốc, vì có thể chứa câu SQL và mật khẩu.
}
if (changedCount !== 1) {
  stop('Chưa đặt lại được, hoặc mất mạng nên không nhận được trả lời. Hãy chạy lại lệnh này để có mật khẩu mới.')
}

console.log(`\nMật khẩu tạm: ${password}`)
console.log('Mật khẩu này chỉ hiện một lần. Gửi riêng cho người đó, nhắc họ đăng nhập rồi đổi ở trang Tài khoản.')
console.log('LƯU Ý KHÓA NHẬT KÝ: Để đọc lại nhật ký sau khi đăng nhập bằng mật khẩu tạm, người đó cần dùng máy từng đăng nhập (còn chìa), hoặc nhập mật khẩu cũ trước khi đặt lại, hoặc nhập mã khôi phục.')
