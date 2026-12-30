// Kiểm tra phân quyền của database trên Supabase trong Docker. Chạy: npm run test:db
// Phần kiểm tra chỉ dùng khóa công khai và gọi thẳng API, giống một người dùng cố lấy dữ liệu của người khác.
// Script tự tạo hai tài khoản thử và một mã sao lưu, xong thì tự xóa. Không đọc .env.local, không đụng dự án thật.
import { execSync } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const MARK = '[test:db]'
const TABLES = ['profiles', 'characters', 'seed_log', 'garden_items', 'categories', 'moods', 'entries', 'answers', 'letters', 'letter_contents', 'entry_versions', 'drafts']

const EMAIL_A = 'test-db-a@example.com'
const EMAIL_B = 'test-db-b@example.com'
const PASSWORD = randomBytes(16).toString('hex')
const BACKUP_TOKEN = randomBytes(32).toString('hex') // mã riêng cho lần chạy này, không phải mã thật

let failCount = 0

// Hỏi Supabase CLI địa chỉ và khóa công khai của Docker. Địa chỉ không nằm trên máy này thì dừng.
function readDocker() {
  let status
  try {
    const output = execSync('npx supabase status --output json', { encoding: 'utf8', stdio: 'pipe' })
    status = JSON.parse(output.slice(output.indexOf('{')))
  } catch {
    console.error('Supabase trong Docker chưa chạy. Cách bật:')
    console.error('  1. Mở Docker Desktop, đợi góc dưới bên trái hiện "Engine running".')
    console.error('  2. Chạy lệnh "npx supabase start -x ..." ghi đủ trong CLAUDE.md, mục "Lệnh hay dùng".')
    console.error('  3. Chạy lại: npm run test:db')
    process.exit(1)
  }
  if (!['localhost', '127.0.0.1'].includes(new URL(status.API_URL).hostname)) {
    console.error('Địa chỉ Supabase không phải localhost hoặc 127.0.0.1. Đã dừng, chưa làm gì.')
    process.exit(1)
  }
  return { url: status.API_URL, key: status.PUBLISHABLE_KEY ?? status.ANON_KEY }
}

// Chạy một câu SQL bằng quyền quản trị trong Docker (không có --remote nên không tới dự án thật).
function runSql(sql) {
  const output = execSync('npx supabase db query --output-format json', { input: sql, encoding: 'utf8', stdio: 'pipe' })
  const start = output.indexOf('{')
  return start === -1 ? [] : (JSON.parse(output.slice(start)).rows ?? [])
}

// Xóa tài khoản thì database tự xóa mọi dữ liệu của tài khoản đó.
function deleteTestUsers() {
  runSql(`delete from auth.users where email in ('${EMAIL_A}', '${EMAIL_B}')`)
}

function report(ok, name, detail = '') {
  if (!ok) failCount++
  console.log(`${ok ? 'ĐẠT' : 'LỖI'}  ${name}${ok ? '' : `  → ${detail}`}`)
}

// Lấy dữ liệu, có lỗi thì dừng. Dùng cho các bước chuẩn bị, không phải bước kiểm tra.
async function must(query) {
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

function connect() {
  return createClient(docker.url, docker.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

// Đăng ký một tài khoản thử, đăng ký xong là đã đăng nhập.
async function signUp(email, name) {
  const client = connect()
  const options = { data: { display_name: name } }
  const { data, error } = await client.auth.signUp({ email, password: PASSWORD, options })
  if (error) throw new Error(`Không tạo được tài khoản ${name}: ${error.message}. Docker có thể đã đủ 10 tài khoản, cần trống 2 chỗ.`)
  return { client, id: data.user.id }
}

// Ngày theo giờ Việt Nam, dạng 2026-12-25. offset = -1 là hôm qua, 1 là ngày mai.
function day(offset = 0) {
  const date = new Date(Date.now() + offset * 24 * 60 * 60 * 1000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(date)
}

// Chụp lại toàn bộ dữ liệu của một người, đọc bằng chính tài khoản của họ.
async function snapshot({ client }) {
  const order = { profiles: 'id', letter_contents: 'letter_id' }
  const rows = await Promise.all(TABLES.map((t) => must(client.from(t).select().order(order[t] ?? 'id'))))
  return JSON.stringify(rows)
}

async function cleanUp({ client }) {
  const entries = await must(client.from('entries').select('id').like('title', `${MARK}%`))
  for (const { id } of entries) {
    await must(client.rpc('trash_entry', { p_id: id })) // bài đã ở "Đã xóa gần đây" thì bước này không làm gì
    await must(client.rpc('purge_entry', { p_id: id }))
  }
  const letters = await must(client.from('letters').select('id').like('title', `${MARK}%`))
  for (const { id } of letters) {
    await must(client.rpc('trash_letter', { p_id: id }))
    await must(client.rpc('purge_letter', { p_id: id })) // nháp phản hồi mất theo thư
  }
  await Promise.all([
    must(client.from('categories').delete().like('name', `${MARK}%`)),
    must(client.from('answers').delete().like('content', `${MARK}%`)),
    must(client.from('drafts').delete().or(`title.like."${MARK}%",content.like."${MARK}%"`)),
  ])
}

// Mã lỗi của database: 42501 thiếu quyền, 23503 sai khóa ngoại, 23514 sai giá trị, P0001 do trigger báo.
// code = null nghĩa là không có lỗi, chỉ có 0 dòng bị ảnh hưởng (RLS giấu dòng đó đi).
async function checkBlocked(name, query, code, owners) {
  const before = await Promise.all(owners.map(snapshot))
  const { data, error } = await query
  const after = await Promise.all(owners.map(snapshot))

  const rightReason = code ? error?.code === code : !error && data?.length === 0
  const unchanged = before.join() === after.join()
  const detail = `mã lỗi ${error?.code}: ${error?.message}, dữ liệu ${unchanged ? 'còn nguyên' : 'ĐÃ BỊ ĐỔI'}`
  report(rightReason && unchanged, name, detail)
}

async function checkAllowed(name, query, isRight = (data) => data?.length === 1) {
  const { data, error } = await query
  report(!error && isRight(data), name, error?.message ?? `kết quả không đúng: ${JSON.stringify(data)}`)
  return data
}

async function run(A, B) {
  const a = A.client
  const b = B.client
  const both = [A, B]

  const [categoryA] = await must(a.from('categories').select().eq('is_default', true))
  const [categoryB] = await must(b.from('categories').select().eq('is_default', true))
  const moodsA = await must(a.from('moods').select().order('position'))
  const newEntry = { category_id: categoryA.id, title: `${MARK} bài`, content_text: 'riêng tư' }

  console.log('\n7. Dữ liệu ban đầu của tài khoản')
  report(categoryA.name === 'Cá nhân' && categoryB.name === 'Cá nhân', 'Có loại mặc định "Cá nhân"')
  const names = moodsA.map((mood) => mood.name).join(', ')
  report(
    names === 'Vui vẻ, Buồn bã, Tức giận, Sợ hãi, Khó chịu, Lo âu, Ghen tị, Xấu hổ, Chán nản',
    'Có đúng 9 cảm xúc mặc định',
    names,
  )

  console.log('\n3. A dùng được dữ liệu của mình')
  const [entry] = await checkAllowed('Thêm bài nháp, published_at trống',
    a.from('entries').insert({ ...newEntry, mood_id: moodsA[0].id }).select(),
    ([row]) => row.published_at === null && row.entry_date === day())
  const [done] = await checkAllowed('Hoàn thành bài thì published_at được ghi',
    a.from('entries').update({ status: 'done' }).eq('id', entry.id).select(), ([row]) => row.published_at !== null)
  await checkAllowed('Sửa bài, chuyển về nháp, đổi ngày: published_at giữ nguyên',
    a.from('entries').update({ title: `${MARK} đã sửa`, status: 'draft', entry_date: day(-9) }).eq('id', entry.id).select(),
    ([row]) => row.published_at === done.published_at && row.title.endsWith('đã sửa'))
  const [category] = await checkAllowed('Thêm loại',
    a.from('categories').insert({ name: `${MARK} loại`, color: '#C9DDF5' }).select())
  await checkAllowed('Sửa loại', a.from('categories').update({ color: '#FFE09A' }).eq('id', category.id).select())
  await must(a.from('entries').update({ category_id: category.id }).eq('id', entry.id))
  await checkAllowed('Xóa loại', a.from('categories').delete().eq('id', category.id).select())
  await checkAllowed('Bài của loại đã xóa chuyển về "Cá nhân"',
    a.from('entries').select().eq('id', entry.id), ([row]) => row.category_id === categoryA.id)
  await checkAllowed('Sửa cảm xúc', a.from('moods').update({ color: '#F3B8C6' }).eq('id', moodsA[0].id).select())
  await must(a.from('moods').update({ color: moodsA[0].color }).eq('id', moodsA[0].id))
  await checkAllowed('Sửa tên, khoảng trắng thừa bị bỏ',
    a.from('profiles').update({ display_name: '  Tên   thử ' }).eq('id', A.id).select(),
    ([row]) => row.display_name === 'Tên thử')

  console.log('\n8. Ảnh đại diện')
  const setAvatar = (columns, client = a) => client.from('profiles').update(columns).eq('id', A.id).select()
  const jpeg = (length) => 'data:image/jpeg;base64,'.padEnd(length, 'A')
  await checkAllowed('Lưu kiểu hoa',
    setAvatar({ avatar_kind: 'flower', avatar_flower: 'sen', avatar_color: '#8FB6EA', avatar_background: '#FFE09A' }))
  await checkBlocked('Chặn kiểu ảnh khi chưa có ảnh', setAvatar({ avatar_kind: 'photo' }), '23514', [A])
  await checkAllowed('Lưu ảnh dài đúng 100.000 ký tự', setAvatar({ avatar_kind: 'photo', avatar_photo: jpeg(100000) }))
  const badAvatars = {
    'ảnh dài 100.001 ký tự': { avatar_photo: jpeg(100001) },
    'ảnh không phải JPEG': { avatar_photo: 'data:image/svg+xml;base64,AAAA' },
    'ảnh là đường dẫn web': { avatar_photo: 'https://example.com/a.jpg' },
    'kiểu lạ': { avatar_kind: 'x' },
    'loài hoa lạ': { avatar_flower: 'hong' },
    'màu hoa lạ': { avatar_color: '#000000' },
    'màu nền lạ': { avatar_background: '#000000' },
    'tên 51 ký tự': { display_name: 'x'.repeat(51) },
  }
  for (const [label, columns] of Object.entries(badAvatars)) {
    await checkBlocked(`Chặn ${label}`, setAvatar(columns), '23514', [A])
  }
  await checkAllowed('B không đọc được ảnh của A', b.from('profiles').select('avatar_photo').eq('id', A.id), (rows) => rows.length === 0)
  await checkBlocked('B không sửa được ảnh của A', setAvatar({ avatar_kind: 'initial' }, b), null, [A])
  await checkAllowed('Đọc 365 câu hỏi', a.from('questions').select('position'), (rows) => rows.length === 365)
  await checkAllowed('Đọc ngày bắt đầu qua hàm', a.rpc('get_question_start_date'), (date) => date === '2026-12-21')

  await checkTrashAndVersions(A, B, newEntry)
  await checkWrittenDays(A, B, newEntry)

  console.log('\n4. Câu trả lời')
  for (const offset of [0, -1, -2, -3]) {
    await checkAllowed(`Trả lời câu của ${offset === 0 ? 'hôm nay' : `${-offset} ngày trước`}`,
      a.from('answers').insert({ question_date: day(offset), content: `${MARK} trả lời` }).select())
  }
  for (const [label, offset] of [['4 ngày trước', -4], ['ngày mai', 1]]) {
    await checkBlocked(`Chặn câu của ${label}`,
      a.from('answers').insert({ question_date: day(offset), content: MARK }).select(), 'P0001', [A])
  }
  const [answer] = await must(a.from('answers').select().eq('question_date', day()))
  await checkAllowed('Sửa nội dung, answered_at giữ nguyên',
    a.from('answers').update({ content: `${MARK} đã sửa` }).eq('id', answer.id).select(),
    ([row]) => row.answered_at === answer.answered_at && row.content.endsWith('đã sửa'))
  await checkAllowed('Xóa câu trả lời', a.from('answers').delete().eq('question_date', day(-3)).select())

  console.log('\n5. Thư chưa đến ngày')
  const letterId = crypto.randomUUID()
  const letter = (openDate, id = letterId) => ({ p_id: id, p_title: `${MARK} thư`, p_content: 'nội dung kín', p_open_date: openDate })
  const letterDraft = { id: letterId, kind: 'letter', title: `${MARK} thư`, content: 'nội dung kín', open_date: day(1) }
  await must(a.from('drafts').insert(letterDraft))
  await checkBlocked('Không niêm phong được thư mở hôm nay, nháp còn nguyên', a.rpc('seal_letter', letter(day())), 'P0001', [A])
  await checkAllowed('Niêm phong thư mở ngày mai', a.rpc('seal_letter', letter(day(1))), (id) => id === letterId)
  await checkAllowed('Niêm phong xong thì nháp bị xóa', a.from('drafts').select().eq('id', letterId), (rows) => rows.length === 0)
  await checkBlocked('Lần tự lưu bị trễ không tạo lại được nháp của thư đã niêm phong', a.from('drafts').insert(letterDraft).select(), 'P0001', [A])
  const twice = await a.rpc('seal_letter', { ...letter(day()), p_title: `${MARK} khác` })
  const sameLetters = await must(a.from('letters').select().like('title', `${MARK}%`))
  report(twice.data === letterId && sameLetters.length === 1 && sameLetters[0].title === `${MARK} thư`, 'Niêm phong lần hai cùng id: vẫn một thư, không báo lỗi ngày')
  await checkBlocked('B dùng id thư của A thì bị chặn', b.rpc('seal_letter', letter(day(1))), 'P0001', both)
  await checkAllowed('Chính chủ thấy tiêu đề', a.from('letters').select().eq('id', letterId))
  const noRow = (rows) => rows.length === 0
  await checkAllowed('Chính chủ không đọc được nội dung', a.from('letter_contents').select().eq('letter_id', letterId), noRow)
  await checkAllowed('Không lấy được nội dung qua bảng letters',
    a.from('letters').select('id, letter_contents(content)').eq('id', letterId),
    ([row]) => !JSON.stringify(row).includes('nội dung kín'))
  await checkBlocked('Không mở được', a.rpc('open_letter', { p_letter_id: letterId }), 'P0001', [A])
  await checkBlocked('Không phản hồi được', a.rpc('save_reply', { p_letter_id: letterId, p_reply: 'x' }), 'P0001', [A])
  await checkBlocked('Không xóa thẳng được', a.from('letters').delete().eq('id', letterId).select(), '42501', [A])
  await checkBlocked('Không tự ghi được deleted_at', a.from('letters').update({ deleted_at: '2026-01-01' }).eq('id', letterId).select(), '42501', [A])
  await checkBlocked('Không đổi được ngày mở', a.from('letters').update({ open_date: day() }).eq('id', letterId).select(), '42501', [A])
  await checkBlocked('Không sửa được nội dung', a.from('letter_contents').update({ content: 'x' }).eq('letter_id', letterId).select(), '42501', [A])
  await checkBlocked('Không thêm thẳng vào bảng thư',
    a.from('letters').insert({ user_id: A.id, title: MARK, open_date: day() }).select(), '42501', [A])

  await checkLetterTrash(A, B, letterId)
  const draftId = await checkDrafts(A, B, letterId)

  console.log('\n6. Các cột và bảng bị khóa')
  await checkBlocked('Không đọc được app_settings', a.from('app_settings').select(), '42501', [A])
  await checkBlocked('Không sửa được app_settings', a.from('app_settings').update({ max_users: 99 }).eq('id', 1).select(), '42501', [A])
  const past = '2026-01-01T00:00:00Z'
  await checkBlocked('Không sửa được published_at', a.from('entries').update({ published_at: past }).eq('id', entry.id).select(), '42501', [A])
  await checkBlocked('Không tự ghi published_at khi thêm', a.from('entries').insert({ ...newEntry, published_at: past }).select(), '42501', [A])
  await checkBlocked('Không sửa được answered_at', a.from('answers').update({ answered_at: past }).eq('id', answer.id).select(), '42501', [A])
  await checkBlocked('Không sửa được question_position', a.from('answers').update({ question_position: 9 }).eq('id', answer.id).select(), '42501', [A])
  await checkBlocked('Không đổi được ngày của câu trả lời', a.from('answers').update({ question_date: day(-3) }).eq('id', answer.id).select(), '42501', [A])
  await checkBlocked('Không tự đặt is_default', a.from('categories').insert({ name: MARK, color: '#C9DDF5', is_default: true }).select(), '42501', [A])
  await checkBlocked('Không sửa được loại mặc định', a.from('categories').update({ name: 'x' }).eq('id', categoryA.id).select(), null, [A])
  await checkBlocked('Không xóa được loại mặc định', a.from('categories').delete().eq('id', categoryA.id).select(), null, [A])
  await checkBlocked('Không xóa được cảm xúc', a.from('moods').delete().eq('id', moodsA[0].id).select(), '42501', [A])
  await checkBlocked('Không ẩn được hết cảm xúc', a.from('moods').update({ is_hidden: true }).eq('user_id', A.id).select(), 'P0001', [A])
  await checkBlocked('Không viết được bài ngày mai', a.from('entries').insert({ ...newEntry, entry_date: day(1) }).select(), 'P0001', [A])

  console.log('\n1. B không đụng được dữ liệu của A')
  const newValue = {
    profiles: { display_name: 'x' }, characters: { is_shown: false }, seed_log: { amount: 99 }, garden_items: { is_shown: false },
    categories: { name: 'x' }, moods: { name: 'x' }, entries: { title: 'x' },
    answers: { content: 'x' }, letters: { title: 'x' }, letter_contents: { content: 'x' }, entry_versions: { title: 'x' },
    drafts: { content: 'x' },
  }
  // Bảng không cấp quyền sửa hoặc xóa cho ai thì báo thiếu quyền, bảng còn lại thì RLS trả về 0 dòng.
  const noUpdate = ['seed_log', 'garden_items', 'letters', 'letter_contents', 'entry_versions']
  const noDelete = ['profiles', 'characters', 'seed_log', 'garden_items', 'moods', 'letters', 'letter_contents', 'entries', 'entry_versions']
  for (const table of TABLES) {
    const owner = table === 'profiles' ? 'id' : 'user_id'
    await checkAllowed(`${table}: B không đọc được`, b.from(table).select().eq(owner, A.id), noRow)
    await checkBlocked(`${table}: B không sửa được`, b.from(table).update(newValue[table]).eq(owner, A.id).select(),
      noUpdate.includes(table) ? '42501' : null, [A])
    await checkBlocked(`${table}: B không xóa được`, b.from(table).delete().eq(owner, A.id).select(),
      noDelete.includes(table) ? '42501' : null, [A])
  }
  const entryB = { ...newEntry, category_id: categoryB.id }
  const forA = {
    profiles: { id: A.id, display_name: 'x' },
    characters: { user_id: A.id, kind: 'butterfly' },
    seed_log: { user_id: A.id, reason: 'entry', ref: '2026-01-01', amount: 5 },
    garden_items: { id: crypto.randomUUID(), user_id: A.id, kind: 'goldfish' },
    categories: { user_id: A.id, name: MARK, color: '#C9DDF5' },
    moods: { user_id: A.id, name: MARK, flower: 'cuc', color: '#FDBB2E', face: 'cuoi' },
    entries: { ...newEntry, user_id: A.id },
    answers: { user_id: A.id, question_date: day(-3), content: MARK },
    letters: { user_id: A.id, title: MARK, open_date: day(1) },
    letter_contents: { user_id: A.id, letter_id: letterId, content: MARK },
    entry_versions: { user_id: A.id, entry_id: entry.id, title: MARK, content_text: 'x', saved_at: past },
    drafts: { user_id: A.id, id: crypto.randomUUID(), kind: 'letter', content: MARK },
  }
  for (const table of TABLES) {
    await checkBlocked(`${table}: B không thêm được dữ liệu mang tên A`, b.from(table).insert(forA[table]).select(), '42501', both)
  }
  await checkBlocked('B không gắn được loại của A', b.from('entries').insert({ ...entryB, category_id: categoryA.id }).select(), '23503', both)
  await checkBlocked('B không gắn được cảm xúc của A', b.from('entries').insert({ ...entryB, mood_id: moodsA[0].id }).select(), '23503', both)
  await checkBlocked('B không mở được thư của A', b.rpc('open_letter', { p_letter_id: letterId }), 'P0001', both)
  await checkBlocked('B không phản hồi được thư của A', b.rpc('save_reply', { p_letter_id: letterId, p_reply: 'x' }), 'P0001', both)

  console.log('\n2. Người chưa đăng nhập')
  const guest = connect()
  await Promise.all([...TABLES, 'questions', 'app_settings', 'backup_access'].map(async (table) => {
    const { error } = await guest.from(table).select()
    report(error?.code === '42501', `Không đọc được ${table}`, error?.message ?? 'đọc được')
  }))
  await checkAllowed('Gọi được signup_open, chỉ trả về đúng hoặc sai', guest.rpc('signup_open'), (open) => typeof open === 'boolean')
  await checkBlocked('Không gọi được get_question_start_date', guest.rpc('get_question_start_date'), '42501', [])
  await checkBlocked('Không gọi được get_written_days', guest.rpc('get_written_days'), '42501', [])
  await checkBlocked('Không gọi được seal_letter', guest.rpc('seal_letter', letter(day(1), crypto.randomUUID())), '42501', both)
  for (const name of ['trash_entry', 'restore_entry', 'purge_entry']) {
    await checkBlocked(`Không gọi được ${name}`, guest.rpc(name, { p_id: entry.id }), '42501', [A])
  }
  for (const name of ['trash_letter', 'restore_letter', 'purge_letter']) {
    await checkBlocked(`Không gọi được ${name}`, guest.rpc(name, { p_id: letterId }), '42501', [A])
  }

  console.log('\n10. Sao lưu')
  const wrongTokens = { 'thiếu mã': {}, 'mã trống': { p_token: '' }, 'mã null': { p_token: null }, 'sai mã': { p_token: 'x'.repeat(64) } }
  for (const [label, token] of Object.entries(wrongTokens)) {
    const { data, error } = await guest.rpc('backup_rows', { p_table: 'entries', ...token })
    report(error && data === null, `Không lấy được dữ liệu khi ${label}`, 'lấy được dữ liệu')
  }
  await checkBlocked('Người đã đăng nhập không gọi được hàm sao lưu', b.rpc('backup_rows', { p_token: 'x', p_table: 'entries' }), '42501', [])
  await checkBlocked('Không đọc được bản băm của mã', a.from('backup_access').select(), '42501', [])
  await checkAllowed('Đúng mã thì lấy được, chỉ xem số dòng', guest.rpc('backup_rows', { p_token: BACKUP_TOKEN, p_table: 'entries' }),
    ({ rows, counts }) => rows.length === Math.min(500, counts.entries) && Object.keys(counts).length === 16)
  await checkBlocked('Đúng mã cũng không lấy được bảng ngoài danh sách',
    guest.rpc('backup_rows', { p_token: BACKUP_TOKEN, p_table: 'backup_access' }), 'P0001', [])

  await checkCharactersAndWatering(A, B)
  await checkSeedsAndPond(A, B, guest)
  await checkSceneryAndRareColors(A, B, guest)
  await checkStreakCan(A, B, guest)
  await checkClusterAndLetterMoods(A, B, guest)

  console.log('\nDọn dẹp')
  await must(a.rpc('trash_letter', { p_id: letterId }))
  await checkAllowed('A xóa hẳn được thư còn niêm phong', a.rpc('purge_letter', { p_id: letterId }), (data) => data === null)
  await checkAllowed('Xóa hẳn thư thì nháp phản hồi mất theo', a.from('drafts').select().eq('id', draftId), noRow)
}

// Thư đang niêm phong: xóa, khôi phục, và các việc B không được làm.
// Thư đã mở chỉ thử được trên Docker, vì phải đổi ngày mở bằng quyền quản trị.
async function checkLetterTrash(A, B, id) {
  const a = A.client
  const b = B.client
  const read = () => must(a.from('letters').select().eq('id', id)).then((rows) => rows[0])
  const call = (name, client = a) => client.rpc(name, { p_id: id })

  console.log('\n11. Đã xóa gần đây của thư')
  const original = await read()
  await checkBlocked('Không xóa hẳn được thư chưa vào "Đã xóa gần đây"', call('purge_letter'), 'P0001', [A])
  const before = await Promise.all([A, B].map(snapshot))
  const trashedByB = await call('trash_letter', b)
  report(trashedByB.data === false && before.join() === (await Promise.all([A, B].map(snapshot))).join(), 'B không xóa được thư của A')

  await checkAllowed('A chuyển thư vào "Đã xóa gần đây"', call('trash_letter'), (moved) => moved === true)
  await checkAllowed('Thư đã xóa: không đọc được nội dung', a.from('letter_contents').select().eq('letter_id', id), (rows) => rows.length === 0)
  await checkBlocked('Thư đã xóa: không mở được', a.rpc('open_letter', { p_letter_id: id }), 'P0001', [A])
  await checkBlocked('Thư đã xóa: không phản hồi được', a.rpc('save_reply', { p_letter_id: id, p_reply: 'x' }), 'P0001', [A])
  await checkBlocked('B không khôi phục được thư của A', call('restore_letter', b), 'P0001', [A, B])
  await checkBlocked('B không xóa hẳn được thư của A', call('purge_letter', b), 'P0001', [A, B])

  await must(call('restore_letter'))
  report(JSON.stringify(await read()) === JSON.stringify(original), 'Khôi phục thư: mọi cột như cũ')
  await checkAllowed('Khôi phục thư chưa đến ngày: vẫn không đọc được nội dung', a.from('letter_contents').select().eq('letter_id', id), (rows) => rows.length === 0)
}

// Trả về id của nháp phản hồi, để cuối cùng xem nó có mất theo thư không.
async function checkDrafts(A, B, letterId) {
  const a = A.client
  const b = B.client
  const add = (row, client = a) => client.from('drafts').insert({ id: crypto.randomUUID(), content: `${MARK} nháp`, ...row }).select()
  const oldDay = day(-30)

  console.log('\n12. Nháp câu trả lời, thư, phản hồi')
  const [answer] = await checkAllowed('Thêm nháp câu trả lời', add({ kind: 'answer', question_date: oldDay }))
  const [letter] = await checkAllowed('Thêm nháp thư', add({ kind: 'letter', title: 'x', open_date: day(5) }))
  const [reply] = await checkAllowed('Thêm nháp phản hồi', add({ kind: 'reply', letter_id: letterId }))
  await checkAllowed('Sửa nháp thì updated_at đổi', a.from('drafts').update({ content: `${MARK} sửa` }).eq('id', letter.id).select(),
    ([row]) => row.updated_at > letter.updated_at)
  await checkBlocked('Mỗi câu hỏi chỉ một nháp', add({ kind: 'answer', question_date: oldDay }), '23505', [A])
  await checkBlocked('Mỗi người chỉ một nháp thư', add({ kind: 'letter' }), '23505', [A])
  await checkBlocked('Mỗi thư chỉ một nháp phản hồi', add({ kind: 'reply', letter_id: letterId }), '23505', [A])
  const wrongRows = {
    'nháp câu trả lời thiếu ngày': { kind: 'answer' },
    'nháp phản hồi thiếu thư': { kind: 'reply' },
    'nháp thư có ngày câu hỏi': { kind: 'letter', question_date: oldDay },
    'nháp câu trả lời có tiêu đề': { kind: 'answer', question_date: day(-31), title: 'x' },
    'nháp câu trả lời có ngày mở': { kind: 'answer', question_date: day(-31), open_date: oldDay },
    'loại nháp lạ': { kind: 'x' },
  }
  for (const [label, row] of Object.entries(wrongRows)) await checkBlocked(`Chặn ${label}`, add(row), '23514', [A])
  await checkBlocked('Không tự ghi được updated_at', a.from('drafts').update({ updated_at: '2026-01-01' }).eq('id', answer.id).select(), '42501', [A])
  await checkBlocked('Không đổi được chủ của nháp', a.from('drafts').update({ user_id: B.id }).eq('id', answer.id).select(), '42501', [A, B])
  await checkBlocked('B không gắn được nháp phản hồi vào thư của A', add({ kind: 'reply', letter_id: letterId }, b), '23503', [A, B])
  await checkAllowed('Xóa nháp', a.from('drafts').delete().eq('id', letter.id).select())
  return reply.id
}

async function checkTrashAndVersions(A, B, newEntry) {
  const a = A.client
  const b = B.client
  const read = (id) => must(a.from('entries').select().eq('id', id)).then((rows) => rows[0])
  const versionsOf = (id) => must(a.from('entry_versions').select().eq('entry_id', id).order('created_at'))
  const call = (name, id, client = a) => client.rpc(name, { p_id: id })
  const draftKey = crypto.randomUUID()
  const write = (id, title, text) =>
    must(a.from('entries').update({ title, content: { draftKey, text }, content_text: text }).eq('id', id).select())

  console.log('\n9. Đã xóa gần đây và bản cũ')
  const long = 'chữ dài '.repeat(100)
  const [entry] = await must(a.from('entries').insert({
    ...newEntry, content: { draftKey, text: long }, content_text: long, status: 'done',
  }).select())
  await checkBlocked('Không tạo được hai bài cùng draftKey',
    a.from('entries').insert({ ...newEntry, content: { draftKey } }).select(), '23505', [A])

  await write(entry.id, `${MARK} bài`, 'x')
  await write(entry.id, `${MARK} bài`, 'xy')
  const versions = await versionsOf(entry.id)
  report(versions.length === 1 && versions[0].content_text === long, 'Xóa gần hết chữ thì bản dài được cất, sửa tiếp trong 10 phút thì không cất thêm', versions.length)

  await checkBlocked('Không tự thêm được bản cũ',
    a.from('entry_versions').insert({ entry_id: entry.id, user_id: A.id, title: 'x', content_text: 'x', saved_at: entry.updated_at }).select(), '42501', [A])
  await checkBlocked('Không sửa được bản cũ', a.from('entry_versions').update({ title: 'x' }).eq('id', versions[0].id).select(), '42501', [A])
  await checkBlocked('Không xóa được bản cũ', a.from('entry_versions').delete().eq('id', versions[0].id).select(), '42501', [A])
  await checkAllowed('B không đọc được bản cũ của A', b.from('entry_versions').select().eq('entry_id', entry.id), (rows) => rows.length === 0)
  await checkBlocked('B không khôi phục được bản cũ của A', b.rpc('restore_version', { p_version_id: versions[0].id }), 'P0001', [A, B])
  const forced = await b.rpc('keep_current_version', { p_entry_id: entry.id })
  report(!forced.error && (await versionsOf(entry.id)).length === 1, 'B không cất thêm được bản cũ cho bài của A')

  await must(a.rpc('restore_version', { p_version_id: versions[0].id }))
  const restored = await read(entry.id)
  report(restored.content_text === long && restored.content.draftKey === draftKey && restored.status === 'done' &&
    restored.published_at === entry.published_at, 'Khôi phục bản cũ: đúng chữ, status và published_at giữ nguyên')
  report((await versionsOf(entry.id)).at(-1).content_text === 'xy', 'Bản đang có được cất trước khi khôi phục')

  await checkBlocked('Không xóa thẳng được entries', a.from('entries').delete().eq('id', entry.id).select(), '42501', [A])
  await checkBlocked('Không tự ghi được deleted_at', a.from('entries').update({ deleted_at: entry.updated_at }).eq('id', entry.id).select(), '42501', [A])
  await checkBlocked('Không xóa hẳn được bài chưa vào "Đã xóa gần đây"', call('purge_entry', entry.id), 'P0001', [A])
  const before = await Promise.all([A, B].map(snapshot))
  const trashedByB = await call('trash_entry', entry.id, b)
  report(trashedByB.data === false && before.join() === (await Promise.all([A, B].map(snapshot))).join(), 'B không xóa được bài của A')

  await checkAllowed('A chuyển bài vào "Đã xóa gần đây"', call('trash_entry', entry.id), (moved) => moved === true)
  await checkBlocked('Bài đã xóa không sửa được', a.from('entries').update({ title: 'x' }).eq('id', entry.id).select(), null, [A])
  await checkBlocked('Bài đã xóa không khôi phục bản cũ được', a.rpc('restore_version', { p_version_id: versions[0].id }), 'P0001', [A])
  await checkBlocked('B không khôi phục được bài của A', call('restore_entry', entry.id, b), 'P0001', [A, B])
  await checkBlocked('B không xóa hẳn được bài của A', call('purge_entry', entry.id, b), 'P0001', [A, B])

  await must(call('restore_entry', entry.id))
  const back = await read(entry.id)
  const same = ['title', 'content_text', 'category_id', 'mood_id', 'entry_date', 'status', 'published_at'].every((name) => back[name] === restored[name])
  report(same && back.deleted_at === null, 'Khôi phục bài: nội dung, loại, cảm xúc, published_at như cũ')

  const [category] = await must(a.from('categories').insert({ name: `${MARK} loại`, color: '#C9DDF5' }).select())
  await must(a.from('entries').update({ category_id: category.id }).eq('id', entry.id))
  await must(call('trash_entry', entry.id))
  await must(a.from('categories').delete().eq('id', category.id))
  report((await read(entry.id)).category_id === newEntry.category_id, 'Xóa loại khi bài đang ở "Đã xóa gần đây": bài về "Cá nhân"')
  await must(call('restore_entry', entry.id))

  const [draft] = await must(a.from('entries').insert({ ...newEntry, title: `${MARK} nháp`, content: { text: 'chữ cũ' }, content_text: 'chữ cũ' }).select())
  await must(a.from('entries').update({ title: '', content: {}, content_text: '' }).eq('id', draft.id))
  await must(call('trash_entry', draft.id))
  await must(call('restore_entry', draft.id))
  report((await read(draft.id)).content_text === 'chữ cũ', 'Nháp bị xóa trắng: khôi phục lấy lại được chữ')
  const [empty] = await must(a.from('entries').insert({ category_id: newEntry.category_id }).select())
  await must(call('trash_entry', empty.id))
  report((await read(empty.id)) === undefined, 'Nháp chưa từng có chữ thì xóa luôn')

  await must(call('trash_entry', entry.id))
  await checkAllowed('A xóa hẳn được bài đã xóa', call('purge_entry', entry.id), (data) => data === null)
  report((await read(entry.id)) === undefined && (await versionsOf(entry.id)).length === 0, 'Xóa hẳn bài thì các bản cũ cũng mất')
}

// Các ngày đã viết của khu vườn. Dùng ngày cách đây hơn 100 ngày để không trùng bài có sẵn của tài khoản thử.
async function checkWrittenDays(A, B, newEntry) {
  const a = A.client
  const getDays = ({ client }) => must(client.rpc('get_written_days'))
  const addEntry = (columns) => must(a.from('entries').insert({ ...newEntry, ...columns }).select()).then((rows) => rows[0])
  const [draftDay, lateDay, answerDay] = [day(-101), day(-102), day(-3)]

  console.log('\n13. Các ngày đã viết của khu vườn')
  const startA = await getDays(A)
  const startB = await getDays(B)
  const isFree = [draftDay, lateDay, answerDay].every((date) => !startA.written.includes(date))
  report(isFree, 'Các ngày dùng để thử đang trống', 'tài khoản A đã có bài ở những ngày này')

  await addEntry({ entry_date: draftDay })
  const late = await addEntry({ entry_date: lateDay, status: 'done' })
  const today = await addEntry({ status: 'done' })
  await must(a.from('answers').insert({ question_date: answerDay, content: `${MARK} trả lời bù` }))
  const days = await getDays(A)
  report(!days.written.includes(draftDay), 'Bài nháp không được tính')
  report(days.written.includes(lateDay) && !days.on_time.includes(lateDay), 'Bài viết bù: đã viết, không đúng ngày')
  report(days.written.includes(answerDay) && !days.on_time.includes(answerDay), 'Trả lời bù: đã viết, không đúng ngày')
  report(days.written.includes(day()) && days.on_time.includes(day()), 'Bài hôm nay: đã viết và đúng ngày')
  report(JSON.stringify(await getDays(B)) === JSON.stringify(startB), 'B không thấy ngày của A')

  await must(a.rpc('trash_entry', { p_id: late.id }))
  report(!(await getDays(A)).written.includes(lateDay), 'Bài đã xóa không được tính')
  await must(a.rpc('restore_entry', { p_id: late.id }))
  report((await getDays(A)).written.includes(lateDay), 'Khôi phục bài thì ngày được tính lại')

  for (const { id } of [late, today]) await must(a.rpc('trash_entry', { p_id: id }))
  await must(a.from('answers').delete().eq('question_date', answerDay))
  report(JSON.stringify(await getDays(A)) === JSON.stringify(startA), 'Dọn xong thì danh sách ngày trở lại như trước')
}

// Kiểm tra bảng characters, hai cột mới của profiles và trường late trong get_written_days.
async function checkCharactersAndWatering(A, B) {
  const a = A.client
  const b = B.client
  const past = '2026-01-01T00:00:00Z'

  console.log('\n12. Nhân vật, hồ sơ mới và tưới cây')
  await checkAllowed('A thêm nhân vật butterfly',
    a.from('characters').insert({ kind: 'butterfly' }).select(),
    ([row]) => row.kind === 'butterfly' && row.is_shown === true && row.user_id === A.id && Boolean(row.unlocked_at))
  const [butterfly] = await must(a.from('characters').select().eq('kind', 'butterfly'))
  await checkAllowed('Thêm lại butterfly bằng upsert ignoreDuplicates không tạo trùng và trả về rỗng',
    a.from('characters').upsert([{ kind: 'butterfly' }], { onConflict: 'user_id,kind', ignoreDuplicates: true }).select(),
    (rows) => rows.length === 0)
  await checkBlocked('Không thêm được kind không hợp lệ',
    a.from('characters').insert({ kind: 'cat' }).select(), '23514', [A])
  await checkBlocked('Không tự ghi được user_id khi thêm nhân vật',
    a.from('characters').insert({ kind: 'bee', user_id: A.id }).select(), '42501', [A])
  await checkBlocked('Không tự ghi được unlocked_at khi thêm nhân vật',
    a.from('characters').insert({ kind: 'bee', unlocked_at: past }).select(), '42501', [A])
  await checkBlocked('Không tự ghi được is_shown khi thêm nhân vật',
    a.from('characters').insert({ kind: 'bee', is_shown: false }).select(), '42501', [A])
  await checkAllowed('A tắt hiện butterfly',
    a.from('characters').update({ is_shown: false }).eq('id', butterfly.id).select(),
    ([row]) => row.is_shown === false && row.kind === 'butterfly' && row.unlocked_at === butterfly.unlocked_at)
  await checkBlocked('Không sửa được kind',
    a.from('characters').update({ kind: 'bee' }).eq('id', butterfly.id).select(), '42501', [A])
  await checkBlocked('Không sửa được unlocked_at',
    a.from('characters').update({ unlocked_at: past }).eq('id', butterfly.id).select(), '42501', [A])
  await checkBlocked('Không xóa được nhân vật',
    a.from('characters').delete().eq('id', butterfly.id).select(), '42501', [A])
  await checkAllowed('B không đọc được nhân vật của A',
    b.from('characters').select().eq('user_id', A.id), (rows) => rows.length === 0)

  await checkAllowed('A sửa được show_characters',
    a.from('profiles').update({ show_characters: false }).eq('id', A.id).select(),
    ([row]) => row.show_characters === false)
  await checkAllowed('A sửa được table_bouquet đúng định dạng',
    a.from('profiles').update({ table_bouquet: '2026-12' }).eq('id', A.id).select(),
    ([row]) => row.table_bouquet === '2026-12')
  await checkBlocked('Chặn table_bouquet sai tháng',
    a.from('profiles').update({ table_bouquet: '2026-13' }).eq('id', A.id).select(), '23514', [A])
  await checkBlocked('Chặn table_bouquet sai định dạng',
    a.from('profiles').update({ table_bouquet: 'abc' }).eq('id', A.id).select(), '23514', [A])
  await must(a.from('profiles').update({ show_characters: true, table_bouquet: null }).eq('id', A.id))

  // Dọn nhân vật của A bằng quyền quản trị để snapshot cuối khớp ban đầu.
  runSql(`delete from public.characters where user_id = '${A.id}'`)

  // Kiểm tra trường late của get_written_days.
  const [catA] = await must(a.from('categories').select().eq('is_default', true))
  const lateDay = day(-2)
  const lateEntry = await must(a.from('entries').insert({
    category_id: catA.id, entry_date: lateDay, title: `${MARK} viết bù`, status: 'done',
  }).select().single())
  const days = await must(a.rpc('get_written_days'))
  report(
    Array.isArray(days.written) && Array.isArray(days.on_time) && Array.isArray(days.late)
      && days.late.some((item) => item.day === lateDay && Boolean(item.done_at))
      && !days.on_time.includes(lateDay),
    'get_written_days trả về ngày viết bù trong late kèm done_at',
    JSON.stringify(days),
  )
  await must(a.rpc('trash_entry', { p_id: lateEntry.id }))
  await must(a.rpc('purge_entry', { p_id: lateEntry.id }))
}

// Kiểm tra hạt giống, cửa hàng, ao sen và nhân vật đặc biệt (giai đoạn 9, phần A).
async function checkSeedsAndPond(A, B, guest) {
  const a = A.client
  const b = B.client

  console.log('\n14. Hạt giống, cửa hàng, ao sen và tiến độ nhân vật đặc biệt')
  // Người chưa đăng nhập bị chặn đọc shop_items và gọi mọi RPC mới.
  const guestShop = await guest.from('shop_items').select()
  report(guestShop.error?.code === '42501', 'Người chưa đăng nhập không đọc được shop_items')
  for (const [fn, args] of [
    ['collect_seeds', {}],
    ['open_pond', {}],
    ['buy_item', { p_id: crypto.randomUUID(), p_kind: 'goldfish' }],
    ['sell_item', { p_id: crypto.randomUUID() }],
    ['update_item', { p_id: crypto.randomUUID(), p_is_shown: false }],
    ['get_special_progress', {}],
    ['add_taps', { p_flowers: 1, p_apples: 0 }],
  ]) {
    const res = await guest.rpc(fn, args)
    report(res.error?.code === '42501', `Người chưa đăng nhập không gọi được ${fn}`)
  }

  // shop_items: đọc được 18 món (5 nhân vật + 1 bình tưới hòa hôi + 12 đồ ao), không ai sửa/thêm/xóa được.
  const shopRows = await must(a.from('shop_items').select())
  report(shopRows.length === 18, 'shop_items có đủ 18 món (5 nhân vật + 1 bình tưới + 12 đồ ao)', shopRows.length)
  await checkBlocked('Không thêm được vào shop_items', a.from('shop_items').insert({ kind: 'x', place: 'pond', role: 'decor', price: 1, min_days: 0, position: 99 }), '42501', [A])
  await checkBlocked('Không sửa được shop_items', a.from('shop_items').update({ price: 1 }).eq('kind', 'goldfish'), '42501', [A])
  await checkBlocked('Không xóa được shop_items', a.from('shop_items').delete().eq('kind', 'goldfish'), '42501', [A])

  // profiles.flower_taps và apple_drops không ghi thẳng được.
  await checkBlocked('Không sửa thẳng được flower_taps', a.from('profiles').update({ flower_taps: 5 }).eq('id', A.id), '42501', [A])
  await checkBlocked('Không sửa thẳng được apple_drops', a.from('profiles').update({ apple_drops: 5 }).eq('id', A.id), '42501', [A])

  // Mở rộng characters đủ 8 cảnh vật mới (giai đoạn 9B).
  for (const kind of ['jar', 'mailbox', 'rainbow', 'bench', 'pinwheel', 'basket', 'lantern', 'balloon']) {
    const res = await a.from('characters').insert({ kind }).select()
    report(!res.error && res.data.length === 1, `Thêm được cảnh vật ${kind}`, res.error?.message)
  }

  // Xóa dữ liệu thử seed_log/garden_items/characters/entries/answers của A bằng quyền quản trị để kiểm tra sạch.
  runSql(`do $$ begin
    delete from public.seed_log where user_id = '${A.id}';
    delete from public.garden_items where user_id = '${A.id}';
    delete from public.characters where user_id = '${A.id}';
    delete from public.answers where user_id = '${A.id}';
    delete from public.entries where user_id = '${A.id}';
    update public.profiles set flower_taps = 0, apple_drops = 0 where id = '${A.id}';
  end $$`)

  // Tạo 1 bài hôm nay (+5), 1 câu trả lời hôm nay (+3), 1 bài viết bù hôm qua (+2), 1 trả lời bù 2 ngày trước (+1), 1 bài bù 4 ngày trước (0), 1 nhân vật (+10).
  const [catA] = await must(a.from('categories').select().eq('is_default', true))
  const eToday = await must(a.from('entries').insert({ category_id: catA.id, entry_date: day(0), title: `${MARK} t`, status: 'done' }).select().single())
  await must(a.from('entries').insert({ category_id: catA.id, entry_date: day(0), title: `${MARK} t2`, status: 'done' })) // bài thứ 2 cùng ngày: 0
  await must(a.from('entries').insert({ category_id: catA.id, entry_date: day(-1), title: `${MARK} late`, status: 'done' })) // +2
  await must(a.from('entries').insert({ category_id: catA.id, entry_date: day(-4), title: `${MARK} old`, status: 'done' })) // 0
  await must(a.from('answers').insert({ question_date: day(0), content: `${MARK} a` })) // +3
  await must(a.from('answers').insert({ question_date: day(-2), content: `${MARK} a2` })) // +1
  await must(a.from('characters').insert({ kind: 'butterfly' })) // +10

  const c1 = await must(a.rpc('collect_seeds'))
  report(c1.total === 21 && c1.added.length === 5, 'collect_seeds cộng đủ 5+3+2+1+10 = 21 hạt, bỏ qua bài thứ 2 và bài bù ngày thứ 4', JSON.stringify(c1))
  const c2 = await must(a.rpc('collect_seeds'))
  report(c2.total === 21 && c2.added.length === 0, 'Gọi collect_seeds lần 2 không cộng trùng', JSON.stringify(c2))

  // Xóa bài hôm nay: hạt không giảm. Viết lại: không cộng thêm.
  await must(a.rpc('trash_entry', { p_id: eToday.id }))
  const c3 = await must(a.rpc('collect_seeds'))
  report(c3.total === 21 && c3.added.length === 0, 'Xóa bài không trừ hạt', JSON.stringify(c3))
  await must(a.from('entries').insert({ category_id: catA.id, entry_date: day(0), title: `${MARK} t-new`, status: 'done' }))
  const c4 = await must(a.rpc('collect_seeds'))
  report(c4.total === 21 && c4.added.length === 0, 'Viết lại cho ngày đó không cộng thêm', JSON.stringify(c4))

  // Kiểm tra open_pond khi < 30 ngày.
  const pondUnder = await must(a.rpc('open_pond'))
  report(pondUnder.written_days < 30 && pondUnder.gifted === false && pondUnder.items.length === 0, 'Dưới 30 ngày không được tặng cá vàng')

  // Chèn thêm cho đủ 30 ngày viết (để thử ao sen).
  runSql(`
    insert into public.entries (user_id, category_id, entry_date, title, status, published_at)
    select '${A.id}', '${catA.id}', (current_date - g)::date, '${MARK} fill ' || g, 'done', now()
    from generate_series(10, 40) as g;
  `)
  const pondOpen1 = await must(a.rpc('open_pond'))
  const pondOpen2 = await must(a.rpc('open_pond'))
  const giftFish = pondOpen1.items.find((i) => i.is_gift && i.kind === 'goldfish')
  report(pondOpen1.gifted === true && Boolean(giftFish) && pondOpen2.gifted === false && pondOpen2.items.length === 1, 'Đủ 30 ngày tặng đúng 1 cá vàng, gọi lại không tặng thêm')

  // Không bán được cá vàng được tặng.
  const sellGift = await a.rpc('sell_item', { p_id: giftFish.id })
  report(Boolean(sellGift.error), 'Không bán được cá vàng được tặng')

  // Đặt hạt đúng 5 hạt để kiểm tra race condition 2 lệnh mua cùng lúc.
  runSql(`do $$ begin
    delete from public.seed_log where user_id = '${A.id}';
    insert into public.seed_log (user_id, reason, ref, amount) values ('${A.id}', 'entry', '2026-01-01', 5);
  end $$`)
  const buyId1 = crypto.randomUUID()
  const buyId2 = crypto.randomUUID()
  const [r1, r2] = await Promise.all([
    a.rpc('buy_item', { p_id: buyId1, p_kind: 'goldfish' }),
    a.rpc('buy_item', { p_id: buyId2, p_kind: 'goldfish' }),
  ])
  const okCount = [r1, r2].filter((r) => !r.error).length
  const finalBalanceRows = runSql(`select coalesce(sum(amount), 0)::int as total from public.seed_log where user_id = '${A.id}'`)
  const winnerId = !r1.error ? buyId1 : buyId2
  report(okCount === 1 && finalBalanceRows[0].total === 0, 'Hai lệnh mua chạy cùng lúc khi chỉ đủ hạt cho 1 món: đúng 1 thành công, hạt = 0 không âm', JSON.stringify({ okCount, total: finalBalanceRows[0].total }))

  // Gọi trùng mã mua không trừ thêm, không tạo trùng.
  const dupBuy = await must(a.rpc('buy_item', { p_id: winnerId, p_kind: 'goldfish' }))
  report(dupBuy.already_bought === true && dupBuy.total === 0, 'Gọi buy_item trùng mã không trừ thêm hạt')

  // Tài khoản B không bán/dời được đồ của A.
  const bSell = await b.rpc('sell_item', { p_id: winnerId })
  const bUpdate = await b.rpc('update_item', { p_id: winnerId, p_is_shown: false })
  report(Boolean(bSell.error) && Boolean(bUpdate.error), 'B không bán hoặc cất/dời được đồ của A')

  // Bán cá vàng (giá 5 -> nhận floor(5/2) = 2), bán lại không cộng thêm, mua lại cùng mã đã bán không mua lần nữa.
  const sell1 = await must(a.rpc('sell_item', { p_id: winnerId }))
  const sell2 = await must(a.rpc('sell_item', { p_id: winnerId }))
  report(sell1.sold === true && sell1.refund === 2 && sell1.total === 2 && sell2.sold === false && sell2.total === 2, 'Bán cá vàng hoàn 2 hạt (làm tròn xuống), gọi lại không cộng thêm')
  const rebuyAfterSell = await must(a.rpc('buy_item', { p_id: winnerId, p_kind: 'goldfish' }))
  report(rebuyAfterSell.already_bought === true && rebuyAfterSell.total === 2, 'Gọi lại buy_item cùng mã sau khi đã bán vẫn không mua lần nữa')

  // Kiểm tra giới hạn 14 con vật dưới ao, mua thêm tự vào kho.
  runSql(`do $$ begin
    delete from public.seed_log where user_id = '${A.id}';
    insert into public.seed_log (user_id, reason, ref, amount) values ('${A.id}', 'entry', '2026-01-01', 200);
  end $$`)
  for (let i = 0; i < 13; i++) await must(a.rpc('buy_item', { p_id: crypto.randomUUID(), p_kind: 'goldfish' })) // +1 tặng = 14 đang hiện
  const overflow = await must(a.rpc('buy_item', { p_id: crypto.randomUUID(), p_kind: 'goldfish' }))
  report(overflow.item.is_shown === false, 'Ao đã đủ 14 con vật thì con mua thêm tự nằm trong kho')
  const overUpdate = await a.rpc('update_item', { p_id: overflow.item.id, p_is_shown: true })
  report(Boolean(overUpdate.error), 'update_item chặn thả thêm khi ao đã đủ 14 con vật')

  // Mua phụ kiện, dời x hợp lệ, chặn x ngoài [0, 1].
  const decorRes = await must(a.rpc('buy_item', { p_id: crypto.randomUUID(), p_kind: 'weed', p_x: 0.25 }))
  const moved = await must(a.rpc('update_item', { p_id: decorRes.item.id, p_x: 0.72 }))
  report(moved.x === 0.72, 'update_item lưu đúng vị trí x của phụ kiện')
  const badX = await a.rpc('update_item', { p_id: decorRes.item.id, p_x: 1.5 })
  report(Boolean(badX.error), 'update_item chặn x ngoài [0, 1]')

  // add_taps và get_special_progress.
  const t1 = await must(a.rpc('add_taps', { p_flowers: 5, p_apples: 2 }))
  report(t1.flower_taps === 5 && t1.apple_drops === 2, 'add_taps cộng đúng flower_taps và apple_drops')
  const badTap = await a.rpc('add_taps', { p_flowers: 51, p_apples: 0 })
  report(Boolean(badTap.error), 'add_taps chặn giá trị > 50')
  const prog = await must(a.rpc('get_special_progress'))
  report(prog.flower_taps === 5 && prog.apple_drops === 2 && prog.answers_count === 2, 'get_special_progress trả về đúng tiến độ')

  // Dọn sạch A bằng quyền quản trị để snapshot cuối khớp ban đầu.
  runSql(`do $$ begin
    delete from public.seed_log where user_id = '${A.id}';
    delete from public.garden_items where user_id = '${A.id}';
    delete from public.characters where user_id = '${A.id}';
    delete from public.answers where user_id = '${A.id}';
    delete from public.entries where user_id = '${A.id}';
    update public.profiles set flower_taps = 0, apple_drops = 0 where id = '${A.id}';
  end $$`)
}

async function checkSceneryAndRareColors(A, B, guest) {
  const a = A.client
  const b = B.client

  console.log('\n15. Cảnh vật, màu hiếm và mua con vật khu vườn')
  await checkBlocked('Người chưa đăng nhập không gọi được unlock_rare', guest.rpc('unlock_rare', { p_kinds: ['butterfly'] }), '42501', [])

  // 8 loại cũ bị chặn, 8 cảnh vật mới thêm được.
  const oldKind = await a.from('characters').insert({ kind: 'frog' }).select()
  report(oldKind.error?.code === '23514', 'Chặn loại cũ frog trong characters.kind', oldKind.error?.message ?? 'không chặn')
  await checkAllowed('Thêm được cảnh vật mới jar', a.from('characters').insert({ kind: 'jar' }).select(), (rows) => rows.length === 1 && rows[0].kind === 'jar')

  // Mở bướm cho A (chưa mở ong).
  const [butterflyA] = await must(a.from('characters').insert({ kind: 'butterfly' }).select())

  // Chặn đổi uses_rare = true khi chưa mở màu hiếm.
  const badUsesRare = await a.from('characters').update({ uses_rare: true }).eq('id', butterflyA.id).select()
  report(badUsesRare.error?.code === '23514', 'Chặn đổi uses_rare = true khi chưa mở màu hiếm', badUsesRare.error?.message ?? 'không chặn')

  // Chặn ghi thẳng rare_unlocked_at.
  const badRareAt = await a.from('characters').update({ rare_unlocked_at: '2026-01-01T00:00:00Z' }).eq('id', butterflyA.id).select()
  report(badRareAt.error?.code === '42501', 'Chặn ghi thẳng rare_unlocked_at', badRareAt.error?.message ?? 'không chặn')

  // Chặn gửi loại sai vào unlock_rare.
  const badKind1 = await a.rpc('unlock_rare', { p_kinds: ['jar'] })
  const badKind2 = await a.rpc('unlock_rare', { p_kinds: ['dragon'] })
  report(Boolean(badKind1.error) && Boolean(badKind2.error), 'unlock_rare chặn loại cảnh vật hoặc loại sai')

  // B gọi unlock_rare không mở được màu của A, và không đọc/sửa được uses_rare của A.
  const bUnlock = await must(b.rpc('unlock_rare', { p_kinds: ['butterfly'] }))
  const [aCheck1] = await must(a.from('characters').select('rare_unlocked_at, uses_rare').eq('id', butterflyA.id))
  report(bUnlock.length === 0 && aCheck1.rare_unlocked_at === null, 'B không mở được màu hiếm của A')

  // Gọi unlock_rare lần 1 và lần 2 cho cùng loài.
  const u1 = await must(a.rpc('unlock_rare', { p_kinds: ['butterfly'] }))
  const [after1] = await must(a.from('characters').select('rare_unlocked_at').eq('id', butterflyA.id))
  const u2 = await must(a.rpc('unlock_rare', { p_kinds: ['butterfly'] }))
  const [after2] = await must(a.from('characters').select('rare_unlocked_at').eq('id', butterflyA.id))
  report(
    u1.length === 1 && u1[0] === 'butterfly' && Boolean(after1.rare_unlocked_at) && u2.length === 0 && after2.rare_unlocked_at === after1.rare_unlocked_at,
    'unlock_rare gọi lần 1 trả về butterfly, lần 2 rỗng và giữ nguyên rare_unlocked_at',
  )

  // Sau khi mở thì đổi uses_rare được; B vẫn không sửa được của A.
  const [usesOn] = await must(a.from('characters').update({ uses_rare: true }).eq('id', butterflyA.id).select())
  const bToggle = await must(b.from('characters').update({ uses_rare: false }).eq('id', butterflyA.id).select())
  const [usesOff] = await must(a.from('characters').update({ uses_rare: false }).eq('id', butterflyA.id).select())
  report(usesOn.uses_rare === true && bToggle.length === 0 && usesOff.uses_rare === false, 'Đổi uses_rare sau khi mở được, B không sửa được của A')

  // Mua con vật khu vườn: chưa mở khóa (bee) -> từ chối; đủ 3 con (butterfly: 1 tặng + 2 mua) -> con thứ 4 từ chối.
  runSql(`do $$ begin
    delete from public.seed_log where user_id = '${A.id}';
    insert into public.seed_log (user_id, reason, ref, amount) values ('${A.id}', 'entry', '2026-01-01', 200);
  end $$`)
  const buyLocked = await a.rpc('buy_item', { p_id: crypto.randomUUID(), p_kind: 'bee' })
  report(Boolean(buyLocked.error), 'Không mua được con vật chưa mở khóa (bee)')

  await must(a.rpc('buy_item', { p_id: crypto.randomUUID(), p_kind: 'butterfly' }))
  await must(a.rpc('buy_item', { p_id: crypto.randomUUID(), p_kind: 'butterfly' }))
  const buyFourth = await a.rpc('buy_item', { p_id: crypto.randomUUID(), p_kind: 'butterfly' })
  report(Boolean(buyFourth.error), 'Không mua được con thứ 4 cùng loài (tối đa 3 con)')

  // Giai đoạn 11: kiểm tra characters.spot và profiles.pinned_notes.
  const [jarA] = await must(a.from('characters').select('id').eq('kind', 'jar'))
  const [spotObj] = await must(a.from('characters').update({ spot: { x: 0.3, y: 0.8 } }).eq('id', jarA.id).select())
  const [spotArr] = await must(a.from('characters').update({ spot: [{ x: 0.1, y: 0.7 }, { x: 0.2, y: 0.7 }, { x: 0.3, y: 0.8 }, { x: 0.4, y: 0.8 }] }).eq('id', jarA.id).select())
  report(spotObj.spot?.x === 0.3 && Array.isArray(spotArr.spot) && spotArr.spot.length === 4, 'A lưu được spot dạng object và mảng')

  const badSpotStr = await a.from('characters').update({ spot: 'not-an-object' }).eq('id', jarA.id).select()
  const badSpotLong = await a.from('characters').update({ spot: { pad: 'x'.repeat(410) } }).eq('id', jarA.id).select()
  report(badSpotStr.error?.code === '23514' && badSpotLong.error?.code === '23514', 'Chặn spot sai kiểu hoặc dài quá 400 ký tự')

  const bReadSpot = await must(b.from('characters').select('spot').eq('id', jarA.id))
  const bEditSpot = await must(b.from('characters').update({ spot: { x: 0.9, y: 0.9 } }).eq('id', jarA.id).select())
  report(bReadSpot.length === 0 && bEditSpot.length === 0, 'B không đọc hoặc sửa được spot của A')

  const twelvePins = Array.from({ length: 12 }, (_, i) => `entry:00000000-0000-0000-0000-${String(i + 1).padStart(12, '0')}`)
  const thirteenPins = [...twelvePins, 'entry:00000000-0000-0000-0000-000000000099']
  const [pin12] = await must(a.from('profiles').update({ pinned_notes: twelvePins }).eq('id', A.id).select())
  const pin13 = await a.from('profiles').update({ pinned_notes: thirteenPins }).eq('id', A.id).select()
  report(pin12.pinned_notes?.length === 12 && pin13.error?.code === '23514', 'Cho phép tối đa 12 ghim, chặn ghim thứ 13')

  const bReadPin = await must(b.from('profiles').select('pinned_notes').eq('id', A.id))
  const bEditPin = await must(b.from('profiles').update({ pinned_notes: [] }).eq('id', A.id).select())
  report(bReadPin.length === 0 && bEditPin.length === 0, 'B không đọc hoặc sửa được pinned_notes của A')
  await must(a.from('profiles').update({ pinned_notes: null }).eq('id', A.id))

  console.log('\n16. Chỉ dẫn trong web (profiles.seen_guides)')
  const [freshA] = await must(a.from('profiles').select('seen_guides').eq('id', A.id))
  report(Array.isArray(freshA.seen_guides) && freshA.seen_guides.length === 0, 'Tài khoản mới có seen_guides là danh sách rỗng {}')

  const sixtyGuides = Array.from({ length: 60 }, (_, i) => `g_${i + 1}`)
  const sixtyOneGuides = [...sixtyGuides, 'g_61']
  const [saved60] = await must(a.from('profiles').update({ seen_guides: sixtyGuides }).eq('id', A.id).select('seen_guides'))
  const blocked61 = await a.from('profiles').update({ seen_guides: sixtyOneGuides }).eq('id', A.id).select('seen_guides')
  report(saved60.seen_guides?.length === 60 && blocked61.error?.code === '23514', 'A sửa được seen_guides tới 60 mục, chặn mục thứ 61')

  const bReadGuide = await must(b.from('profiles').select('seen_guides').eq('id', A.id))
  const bEditGuide = await must(b.from('profiles').update({ seen_guides: [] }).eq('id', A.id).select('seen_guides'))
  report(bReadGuide.length === 0 && bEditGuide.length === 0, 'B không đọc hoặc sửa được seen_guides của A')
  await must(a.from('profiles').update({ seen_guides: [] }).eq('id', A.id))

  // Dọn sạch A.
  runSql(`do $$ begin
    delete from public.seed_log where user_id = '${A.id}';
    delete from public.garden_items where user_id = '${A.id}';
    delete from public.characters where user_id = '${A.id}';
  end $$`)
}

// Kiểm tra Bình tưới hòa hôi (mục 2.26): mua, dùng, mua và dùng, giới hạn ngày, đồng thời, phân quyền.
async function checkStreakCan(A, B, guest) {
  const a = A.client
  const b = B.client

  console.log('\n17. Bình tưới hòa hôi (streak_can & rescue_day)')
  await checkBlocked('Người chưa đăng nhập không gọi được rescue_day', guest.rpc('rescue_day', { p_day: day(-2), p_allow_buy: true }), '42501', [])

  // Dọn sạch A và tạo bài đúng ngày cách đây 35 ngày (ngày đúng ngày đầu tiên), cộng 100 hạt.
  const [catA] = await must(a.from('categories').select().eq('is_default', true))
  const firstDay = day(-35)
  const onTimeMid = day(-10)
  runSql(`do $$ begin
    delete from public.seed_log where user_id = '${A.id}';
    delete from public.garden_items where user_id = '${A.id}';
    delete from public.answers where user_id = '${A.id}';
    delete from public.entries where user_id = '${A.id}';
    insert into public.entries (user_id, category_id, entry_date, title, status) values
      ('${A.id}', '${catA.id}', '${firstDay}', '${MARK} first', 'done'),
      ('${A.id}', '${catA.id}', '${onTimeMid}', '${MARK} mid', 'done');
    alter table public.entries disable trigger user;
    update public.entries set published_at = (entry_date || 'T08:00:00+07:00')::timestamptz
      where user_id = '${A.id}' and entry_date in ('${firstDay}', '${onTimeMid}');
    alter table public.entries enable trigger user;
    insert into public.seed_log (user_id, reason, ref, amount) values ('${A.id}', 'entry', '2026-01-01', 100);
  end $$`)

  // Mua 1 bình: trừ 36 hạt, is_shown = false, x = null, không bán lại được.
  const canId = crypto.randomUUID()
  const boughtCan = await must(a.rpc('buy_item', { p_id: canId, p_kind: 'streak_can', p_is_shown: true, p_x: 0.5 }))
  report(
    boughtCan.total === 64 && boughtCan.item.is_shown === false && boughtCan.item.x === null && boughtCan.item.used_day === null,
    'Mua bình tưới trừ đúng 36 hạt, is_shown = false, x = null',
    JSON.stringify(boughtCan),
  )
  const sellCan = await a.rpc('sell_item', { p_id: canId })
  report(Boolean(sellCan.error) && sellCan.error.message.includes('Không bán lại được bình tưới'), 'Không bán lại được bình tưới', sellCan.error?.message)

  // Không ghi thẳng được used_day.
  const directUpdate = await a.from('garden_items').update({ used_day: day(-2) }).eq('id', canId).select()
  report(directUpdate.error?.code === '42501', 'Không ai ghi thẳng được used_day', directUpdate.error?.code)

  // B không đọc và không dùng được bình của A.
  const bReadCan = await must(b.from('garden_items').select('id').eq('id', canId))
  const bRescue = await b.rpc('rescue_day', { p_day: day(-2), p_allow_buy: false })
  report(bReadCan.length === 0 && Boolean(bRescue.error), 'B không đọc và không dùng được bình của A')

  // Chặn ngày sai: thứ 31, hôm nay, ngày mai, ngày đúng ngày, trước/bằng ngày đúng ngày đầu tiên.
  for (const [label, target] of [
    ['ngày thứ 31', day(-31)],
    ['hôm nay', day(0)],
    ['ngày mai', day(1)],
    ['ngày đúng ngày', onTimeMid],
    ['ngày đúng ngày đầu tiên', firstDay],
    ['trước ngày đúng ngày đầu tiên', day(-36)],
  ]) {
    const res = await a.rpc('rescue_day', { p_day: target, p_allow_buy: true })
    report(Boolean(res.error), `rescue_day chặn ${label}`, res.error?.message ?? 'không chặn')
  }

  // Ngày thứ 30 được cứu (dùng bình vừa mua -> còn 0 bình, hạt vẫn 64).
  const day30 = day(-30)
  const r30 = await must(a.rpc('rescue_day', { p_day: day30, p_allow_buy: false }))
  report(r30.already === false && r30.cans_left === 0 && r30.total === 64 && r30.used_day === day30, 'Cứu được ngày thứ 30 bằng bình có sẵn', JSON.stringify(r30))

  // Gọi lại cùng ngày thứ 30: trả already = true, không trừ hạt/bình.
  const r30Dup = await must(a.rpc('rescue_day', { p_day: day30, p_allow_buy: true }))
  report(r30Dup.already === true && r30Dup.total === 64 && r30Dup.cans_left === 0, 'Gọi rescue_day 2 lần cùng ngày chỉ trừ 1 lần', JSON.stringify(r30Dup))

  // get_written_days có saved chứa day30.
  const written = await must(a.rpc('get_written_days'))
  report(Array.isArray(written.saved) && written.saved.includes(day30), 'get_written_days trả về danh sách saved', JSON.stringify(written.saved))

  // Hết bình và p_allow_buy = false thì không trừ hạt.
  const rNoAllow = await a.rpc('rescue_day', { p_day: day(-5), p_allow_buy: false })
  const balAfterNoAllow = runSql(`select coalesce(sum(amount), 0)::int as total from public.seed_log where user_id = '${A.id}'`)[0].total
  report(Boolean(rNoAllow.error) && balAfterNoAllow === 64, 'Hết bình với p_allow_buy = false thì không trừ hạt')

  // Hai lệnh rescue_day cùng lúc cho cùng ngày (p_allow_buy = true): chỉ trừ 36 hạt (64 -> 28).
  const sameDay = day(-5)
  const [p1, p2] = await Promise.all([
    a.rpc('rescue_day', { p_day: sameDay, p_allow_buy: true }),
    a.rpc('rescue_day', { p_day: sameDay, p_allow_buy: true }),
  ])
  const okBoth = !p1.error && !p2.error
  const alreadyCount = [p1.data?.already, p2.data?.already].filter(Boolean).length
  const balAfterRace = runSql(`select coalesce(sum(amount), 0)::int as total from public.seed_log where user_id = '${A.id}'`)[0].total
  report(okBoth && alreadyCount === 1 && balAfterRace === 28, 'Hai lệnh rescue_day cùng lúc cho 1 ngày: chỉ trừ 1 lần (36 hạt)', JSON.stringify({ alreadyCount, balAfterRace }))

  // Hạt không âm: đặt 35 hạt, mua và dùng phải bị từ chối.
  runSql(`do $$ begin
    delete from public.seed_log where user_id = '${A.id}';
    insert into public.seed_log (user_id, reason, ref, amount) values ('${A.id}', 'entry', '2026-01-01', 35);
  end $$`)
  const rPoor = await a.rpc('rescue_day', { p_day: day(-4), p_allow_buy: true })
  const balPoor = runSql(`select coalesce(sum(amount), 0)::int as total from public.seed_log where user_id = '${A.id}'`)[0].total
  report(Boolean(rPoor.error) && balPoor === 35, 'Thiếu hạt (35 < 36) khi mua và dùng thì bị chặn, hạt không âm')

  // Dọn sạch A để snapshot cuối khớp ban đầu.
  runSql(`do $$ begin
    delete from public.seed_log where user_id = '${A.id}';
    delete from public.garden_items where user_id = '${A.id}';
    delete from public.characters where user_id = '${A.id}';
    delete from public.answers where user_id = '${A.id}';
    delete from public.entries where user_id = '${A.id}';
  end $$`)
}

// Kiểm tra mục 2.27: cảm xúc thư/nháp, gọi seal_letter/save_reply kiểu cũ & trùng id, text_length.
async function checkClusterAndLetterMoods(A, B, guest) {
  const a = A.client
  const b = B.client

  console.log('\n18. Cảm xúc thư, nháp và text_length (mục 2.27)')
  const [moodA] = await must(a.from('moods').select('id').order('position').limit(1))
  const [moodB1, moodB2] = await must(b.from('moods').select('id').order('position').limit(2))
  const [catA] = await must(a.from('categories').select('id').eq('is_default', true))

  // B không gắn được cảm xúc của A vào nháp thư.
  const badDraft = await b
    .from('drafts')
    .insert({ id: crypto.randomUUID(), kind: 'letter', title: `${MARK} bad`, content: 'abc', mood_id: moodA.id })
  report(badDraft.error?.code === '23503', 'B không gắn được cảm xúc của A vào nháp thư', badDraft.error?.code)

  // Nháp kind = 'answer' không được có mood_id.
  const badAnswerDraft = await a
    .from('drafts')
    .insert({
      id: crypto.randomUUID(),
      kind: 'answer',
      question_date: day(0),
      content: 'abc',
      mood_id: moodA.id,
    })
  report(badAnswerDraft.error?.code === '23514', 'Nháp kind=answer bị chặn khi có mood_id', badAnswerDraft.error?.code)

  // B không gắn được cảm xúc của A vào thư khi niêm phong.
  const badLetter = await b.rpc('seal_letter', {
    p_id: crypto.randomUUID(),
    p_title: `${MARK} bad`,
    p_content: 'abc',
    p_open_date: day(2),
    p_mood_id: moodA.id,
  })
  report(badLetter.error?.code === '23503', 'B không gắn được cảm xúc của A khi niêm phong thư', badLetter.error?.code)

  // Gọi seal_letter kiểu cũ (thiếu p_mood_id) vẫn chạy.
  const legacyId = crypto.randomUUID()
  await must(b.rpc('seal_letter', { p_id: legacyId, p_title: `${MARK} legacy`, p_content: 'abc', p_open_date: day(2) }))
  const [legacyRow] = await must(b.from('letters').select('id, mood_id').eq('id', legacyId))
  report(legacyRow?.mood_id === null, 'Gọi seal_letter kiểu cũ thiếu p_mood_id vẫn chạy')

  // Gọi seal_letter hai lần cùng id: không tạo hai thư và giữ cảm xúc lần đầu.
  const dupId = crypto.randomUUID()
  await must(
    b.rpc('seal_letter', {
      p_id: dupId,
      p_title: `${MARK} dup`,
      p_content: 'nội dung',
      p_open_date: day(2),
      p_mood_id: moodB1.id,
    }),
  )
  await must(
    b.rpc('seal_letter', {
      p_id: dupId,
      p_title: `${MARK} dup 2`,
      p_content: 'nội dung khác',
      p_open_date: day(3),
      p_mood_id: moodB2.id,
    }),
  )
  const dupRows = await must(b.from('letters').select('id, mood_id').eq('id', dupId))
  report(
    dupRows.length === 1 && dupRows[0].mood_id === moodB1.id,
    'Gọi seal_letter 2 lần cùng id không tạo 2 thư và giữ cảm xúc lần đầu',
  )

  // Không sửa thẳng được mood_id hoặc reply_mood_id của letters.
  const directMood = await b.from('letters').update({ mood_id: moodB2.id }).eq('id', dupId).select()
  const directReplyMood = await b.from('letters').update({ reply_mood_id: moodB2.id }).eq('id', dupId).select()
  report(directMood.error?.code === '42501' && directReplyMood.error?.code === '42501', 'Không sửa thẳng được mood_id của thư')

  // text_length đúng và B không đọc được của A.
  const [entryA] = await must(
    a.from('entries').insert({ category_id: catA.id, entry_date: day(0), title: `${MARK} len`, content_text: 'Xin chào' }).select('id, text_length'),
  )
  const bReadLen = await must(b.from('entries').select('id, text_length').eq('id', entryA.id))
  const guestLen = await guest.from('entries').select('id, text_length').eq('id', entryA.id)
  report(entryA.text_length === 8 && bReadLen.length === 0 && Boolean(guestLen.error), 'text_length trả đúng 8 và B/guest không đọc được của A')

  // Dọn dữ liệu thử của phần 18.
  runSql(`do $$ begin
    delete from public.letters where id in ('${legacyId}', '${dupId}');
    delete from public.entries where id = '${entryA.id}';
  end $$`)

  console.log('\n19. Cây nhắc nhở, thành tựu và lời nhắc/tháng mới (mục 2.29, Giai đoạn 13)')
  const kindsA = await must(a.from('note_kinds').select('id, name, color, position').order('position'))
  const kindsB = await must(b.from('note_kinds').select('id, name, color, position').order('position'))
  report(kindsA.length === 3 && kindsB.length === 3, 'Tài khoản mới có sẵn 3 loại lời nhắc mặc định')

  // B không đọc, thêm, sửa, xóa được loại của A.
  const bReadKindsA = await must(b.from('note_kinds').select('id').eq('id', kindsA[0].id))
  const bUpdateKindsA = await must(b.from('note_kinds').update({ name: 'Hack' }).eq('id', kindsA[0].id).select())
  report(bReadKindsA.length === 0 && bUpdateKindsA.length === 0, 'B không đọc/sửa được loại lời nhắc của A')

  // Không xóa thẳng được note_kinds.
  const directDeleteKind = await a.from('note_kinds').delete().eq('id', kindsA[0].id)
  report(directDeleteKind.error?.code === '42501', 'Không xóa thẳng được note_kinds', directDeleteKind.error?.code)

  // Loại của A không gắn được vào lời nhắc của B.
  const badNoteKind = await b.from('notes').insert({ id: crypto.randomUUID(), kind_id: kindsA[0].id, content: `${MARK} bad` })
  report(badNoteKind.error?.code === '23503', 'Loại của A không gắn được vào lời nhắc của B', badNoteKind.error?.code)

  // Giới hạn độ dài lời nhắc > 200 ký tự.
  const tooLongNote = await a.from('notes').insert({ id: crypto.randomUUID(), kind_id: kindsA[0].id, content: 'x'.repeat(201) })
  report(tooLongNote.error?.code === '23514', 'Lời nhắc quá 200 ký tự bị chặn', tooLongNote.error?.code)

  // Tạo lời nhắc của A, kiểm tra B không đọc/sửa/xóa được.
  const noteAId = crypto.randomUUID()
  await must(a.from('notes').insert({ id: noteAId, kind_id: kindsA[1].id, content: `${MARK} nhắc A` }))
  const bReadNotes = await must(b.from('notes').select('id').eq('id', noteAId))
  const bDelNotes = await must(b.from('notes').delete().eq('id', noteAId).select())
  report(bReadNotes.length === 0 && bDelNotes.length === 0, 'B không đọc/xóa được lời nhắc của A')

  // Tạo thêm loại cho A, kiểm tra delete_note_kind chuyển lời nhắc sang loại đầu còn lại.
  const [newKindA] = await must(a.from('note_kinds').insert({ name: `${MARK} Tự tạo`, color: '#DDE3B5', position: 4 }).select('id'))
  await must(a.from('notes').update({ kind_id: newKindA.id }).eq('id', noteAId))
  await must(a.rpc('delete_note_kind', { p_id: newKindA.id }))
  const [movedNote] = await must(a.from('notes').select('kind_id').eq('id', noteAId))
  report(movedNote?.kind_id === kindsA[0].id, 'delete_note_kind chuyển lời nhắc sang loại đầu còn lại và xóa loại')

  // Không xóa được loại cuối cùng.
  await must(b.rpc('delete_note_kind', { p_id: kindsB[2].id }))
  await must(b.rpc('delete_note_kind', { p_id: kindsB[1].id }))
  const delLast = await b.rpc('delete_note_kind', { p_id: kindsB[0].id })
  report(Boolean(delLast.error), 'Không xóa được loại lời nhắc cuối cùng')

  // Khôi phục 2 loại mặc định đã xóa thử của B để cuối script sạch.
  runSql(`insert into public.note_kinds (user_id, name, color, position) values
    ('${B.id}', 'Động viên', '#F3B8C6', 2),
    ('${B.id}', 'Biết ơn', '#C9DDF5', 3)`)

  // Thành tựu: chặn ngày tương lai, B không đọc/sửa/xóa được của A.
  const futureAch = await a.from('achievements').insert({ id: crypto.randomUUID(), title: `${MARK} future`, happened_on: day(1), detail: '' })
  report(Boolean(futureAch.error), 'Thành tựu ngày tương lai bị chặn')
  const achAId = crypto.randomUUID()
  await must(a.from('achievements').insert({ id: achAId, title: `${MARK} thành tựu`, happened_on: day(0), detail: 'chi tiết' }))
  const bReadAch = await must(b.from('achievements').select('id').eq('id', achAId))
  const bDelAch = await must(b.from('achievements').delete().eq('id', achAId).select())
  report(bReadAch.length === 0 && bDelAch.length === 0, 'B không đọc/xóa được thành tựu của A')

  // Không ghi thẳng được daily_note_day và month_greeted.
  const directDay = await a.from('profiles').update({ daily_note_day: day(0) }).eq('id', A.id)
  const directMonth = await a.from('profiles').update({ month_greeted: '2026-12' }).eq('id', A.id)
  report(directDay.error?.code === '42501' && directMonth.error?.code === '42501', 'Không ghi thẳng được daily_note_day/month_greeted')

  // Gọi claim_daily_note và claim_month_greeting 2 lần cùng lúc -> chỉ 1 lần true.
  const [dn1, dn2] = await Promise.all([a.rpc('claim_daily_note'), a.rpc('claim_daily_note')])
  const [mg1, mg2] = await Promise.all([a.rpc('claim_month_greeting'), a.rpc('claim_month_greeting')])
  const trueCount = (r1, r2) => [r1.data, r2.data].filter((v) => v === true).length
  report(trueCount(dn1, dn2) === 1 && trueCount(mg1, mg2) === 1, 'Gọi claim hai lần cùng lúc chỉ một lần được')

  // Dọn dữ liệu thử của phần 19.
  runSql(`do $$ begin
    delete from public.notes where id = '${noteAId}';
    delete from public.achievements where id = '${achAId}';
    update public.profiles set daily_note_day = null, month_greeted = null where id = '${A.id}';
  end $$`)

  console.log('\n20. Mã hóa đầu cuối: user_keys, chặn chữ thường trên từng bảng và khóa thư niêm phong (Giai đoạn 14)')
  const keyIdB = crypto.randomUUID()
  const keyIdB2 = crypto.randomUUID()
  const enc = (txt) => `enc1:${keyIdB}:${Buffer.from(txt).toString('base64')}`

  // Tạo sẵn 1 thư niêm phong chữ thường cho B trước khi bật khóa.
  const sealedId = crypto.randomUUID()
  await must(b.rpc('seal_letter', {
    p_id: sealedId,
    p_title: `${MARK} thư niêm phong`,
    p_content: `${MARK} mật thư chưa đến ngày`,
    p_open_date: day(30),
  }))

  // B tạo chìa active bằng create_user_key.
  const createdKey = await must(b.rpc('create_user_key', {
    p_key_id: keyIdB,
    p_pw_wrapped: 'pwWrap1',
    p_pw_salt: 'pwSalt1',
    p_pw_iterations: 600000,
    p_recovery_wrapped: 'recWrap1',
    p_recovery_salt: 'recSalt1',
  }))
  report(createdKey?.key_id === keyIdB && createdKey?.status === 'active' && createdKey?.locked_at === null,
    'B tạo được chìa active bằng create_user_key')

  // Không ghi đè được chìa active.
  const dupKey = await b.rpc('create_user_key', {
    p_key_id: keyIdB2,
    p_pw_wrapped: 'pwWrap2',
    p_pw_salt: 'pwSalt2',
    p_pw_iterations: 600000,
    p_recovery_wrapped: 'recWrap2',
    p_recovery_salt: 'recSalt2',
  })
  report(Boolean(dupKey.error), 'Không ghi đè được chìa active bằng create_user_key lần 2')

  // A không đọc, thêm, sửa, xóa được chìa của B; B cũng không tự insert/update/delete thẳng user_keys.
  const aReadKey = await must(a.from('user_keys').select('*').eq('user_id', B.id))
  const aDelKey = await a.from('user_keys').delete().eq('id', createdKey.id)
  const bDirectUpd = await b.from('user_keys').update({ pw_wrapped: 'hack' }).eq('id', createdKey.id)
  const bDirectDel = await b.from('user_keys').delete().eq('id', createdKey.id)
  report(
    aReadKey.length === 0 && aDelKey.error?.code === '42501' && bDirectUpd.error?.code === '42501' && bDirectDel.error?.code === '42501',
    'A không đọc/ghi được chìa của B, không ai xóa hay sửa thẳng được user_keys',
  )

  // Kiểm tra hàm đổi bản khóa phải khớp updated_at.
  const badTs = await b.rpc('set_pending_password_wrap', {
    p_key_id: keyIdB,
    p_expected_updated_at: '2020-01-01T00:00:00Z',
    p_pw_wrapped: 'pwWrapNew',
    p_pw_salt: 'pwSaltNew',
    p_pw_iterations: 600000,
  })
  report(Boolean(badTs.error), 'Hàm đổi bản khóa từ chối khi sai updated_at')

  // B đã có user_keys -> KHÔNG ghi được chữ thường ở TỪNG bảng (phải báo "Web vừa có bản mới, hãy tải lại trang").
  const [e2eCatB] = await must(b.from('categories').select('id').limit(1))
  const [e2eNkB] = await must(b.from('note_kinds').select('id').limit(1))
  const plainChecks = [
    ['entries', b.from('entries').insert({ category_id: e2eCatB.id, title: 'chữ thường', content_text: '' })],
    ['answers', b.from('answers').insert({ question_date: day(-1), content: 'chữ thường' })],
    ['letters/seal_letter', b.rpc('seal_letter', { p_id: crypto.randomUUID(), p_title: 'chữ thường', p_content: 'chữ thường', p_open_date: day(10) })],
    ['drafts', b.from('drafts').insert({ id: crypto.randomUUID(), kind: 'letter', title: 'chữ thường', content: 'chữ thường' })],
    ['notes', b.from('notes').insert({ id: crypto.randomUUID(), kind_id: e2eNkB.id, content: 'chữ thường' })],
    ['achievements', b.from('achievements').insert({ id: crypto.randomUUID(), title: 'chữ thường', happened_on: day(0), detail: '' })],
    ['categories', b.from('categories').insert({ name: 'chữ thường', color: '#C9DDF5' })],
    ['moods', b.from('moods').insert({ name: 'chữ thường', flower: 'cuc', color: '#FDBB2E', face: 'cuoi', position: 20 })],
    ['note_kinds', b.from('note_kinds').insert({ name: 'chữ thường', color: '#FFE09A', position: 10 })],
  ]
  for (const [tbl, query] of plainChecks) {
    const res = await query
    report(
      res.error?.code === 'P0001' && /Web vừa có bản mới/i.test(res.error?.message ?? ''),
      `Người đã bật khóa không ghi được chữ thường ở bảng ${tbl}`,
      res.error?.message,
    )
  }

  // Lúc chưa khóa xong (locked_at is null): get_sealed_letter_for_lock trả nội dung cho chính chủ B, từ chối A.
  const gotForLock = await must(b.rpc('get_sealed_letter_for_lock', { p_letter_id: sealedId }))
  const aGotForLock = await a.rpc('get_sealed_letter_for_lock', { p_letter_id: sealedId })
  report(gotForLock === `${MARK} mật thư chưa đến ngày` && Boolean(aGotForLock.error),
    'get_sealed_letter_for_lock chỉ trả nội dung thư niêm phong chữ thường cho chính chủ khi chưa khóa xong')

  // finish_lock từ chối đặt locked_at khi vẫn còn dòng chữ thường.
  const notDoneYet = await must(b.rpc('finish_lock'))
  report(notDoneYet.done === false && notDoneYet.remaining > 0, 'finish_lock không đặt locked_at khi còn chữ thường')

  // Khóa thư niêm phong và mọi dòng mặc định của B qua reencrypt_row.
  await must(b.rpc('reencrypt_row', {
    p_table: 'letters',
    p_id: sealedId,
    p_expected: { title: `${MARK} thư niêm phong`, reply: null },
    p_new: { title: enc('t'), reply: null },
  }))
  await must(b.rpc('reencrypt_row', {
    p_table: 'letter_contents',
    p_id: sealedId,
    p_expected: { content: `${MARK} mật thư chưa đến ngày` },
    p_new: { content: enc('c') },
  }))
  for (const row of await must(b.from('categories').select('id, name'))) {
    if (!row.name.startsWith('enc1:')) {
      await must(b.rpc('reencrypt_row', { p_table: 'categories', p_id: row.id, p_expected: { name: row.name }, p_new: { name: enc(row.name) } }))
    }
  }
  for (const row of await must(b.from('moods').select('id, name'))) {
    if (!row.name.startsWith('enc1:')) {
      await must(b.rpc('reencrypt_row', { p_table: 'moods', p_id: row.id, p_expected: { name: row.name }, p_new: { name: enc(row.name) } }))
    }
  }
  for (const row of await must(b.from('note_kinds').select('id, name'))) {
    if (!row.name.startsWith('enc1:')) {
      await must(b.rpc('reencrypt_row', { p_table: 'note_kinds', p_id: row.id, p_expected: { name: row.name }, p_new: { name: enc(row.name) } }))
    }
  }
  const doneLock = await must(b.rpc('finish_lock'))
  report(doneLock.done === true && doneLock.remaining === 0, 'finish_lock ghi locked_at khi không còn chữ thường', doneLock)

  // Sau khi khóa xong: thư chưa tới ngày không đọc được qua letter_contents lẫn get_sealed_letter_for_lock.
  const directSealed = await must(b.from('letter_contents').select('content').eq('letter_id', sealedId))
  const rpcSealedAfter = await b.rpc('get_sealed_letter_for_lock', { p_letter_id: sealedId })
  report(directSealed.length === 0 && rpcSealedAfter.error?.code === '42501',
    'Sau khi khóa xong, thư chưa tới ngày không lấy được nội dung qua API hay hàm khóa')

  // Kiểm tra bảo vệ dòng đang khóa bằng chìa archived (1h) và content null (4d):
  // Tạo 1 bài content = null đã khóa bằng keyIdB -> chuyển keyIdB sang archived bằng start_fresh_key ->
  // thử UPDATE đổi title trực tiếp -> phải bị chặn; thử trash_entry (không đổi chữ) -> vẫn chạy!
  const [nullEntry] = await must(b.from('entries').insert({
    category_id: e2eCatB.id,
    title: enc('bài content null'),
    content: null,
    content_text: enc('chữ ngắn'),
    text_size: 8,
    is_empty: false,
    text_mark: 'mark1',
  }).select())
  const keyIdBNew = crypto.randomUUID()
  await must(b.rpc('start_fresh_key', {
    p_new_key_id: keyIdBNew,
    p_pw_wrapped: 'pwWrapNew2',
    p_pw_salt: 'pwSaltNew2',
    p_pw_iterations: 600000,
    p_recovery_wrapped: 'recWrapNew2',
    p_recovery_salt: 'recSaltNew2',
  }))
  const updArchived = await b.from('entries').update({
    title: `enc1:${keyIdBNew}:Z2hpZGU=`,
  }).eq('id', nullEntry.id)
  report(
    updArchived.error?.code === 'P0001' && /chìa cũ/i.test(updArchived.error?.message ?? ''),
    'Trigger zz_protect_archived chặn UPDATE đổi chữ của dòng đang khóa bằng chìa archived',
    updArchived.error?.message,
  )
  // reencrypt_row với content = null hoạt động bình thường (4d).
  const reencNull = await must(b.rpc('reencrypt_row', {
    p_table: 'entries',
    p_id: nullEntry.id,
    p_expected: { title: nullEntry.title, content_text: nullEntry.content_text, content: null },
    p_new: {
      title: `enc1:${keyIdBNew}:YmFp`,
      content_text: `enc1:${keyIdBNew}:Y2h1`,
      content: null,
      text_size: 8,
      is_empty: false,
      text_mark: 'mark2',
    },
  }))
  report(reencNull?.content === null && reencNull?.title === `enc1:${keyIdBNew}:YmFp`,
    'reencrypt_row xử lý đúng entries.content là null')
  await must(b.rpc('trash_entry', { p_id: nullEntry.id }))
  await must(b.rpc('purge_entry', { p_id: nullEntry.id }))

  // Dọn dữ liệu thử của phần 20 để trả B về trạng thái ban đầu.
  runSql(`do $$ begin
    alter table public.categories disable trigger user;
    alter table public.moods disable trigger user;
    alter table public.note_kinds disable trigger user;
    delete from public.letters where id = '${sealedId}';
    delete from public.user_keys where user_id = '${B.id}';
    update public.categories set name = 'Cá nhân' where user_id = '${B.id}' and is_default;
    update public.moods set name = case position
      when 1 then 'Vui vẻ' when 2 then 'Buồn bã' when 3 then 'Tức giận'
      when 4 then 'Sợ hãi' when 5 then 'Khó chịu' when 6 then 'Lo âu'
      when 7 then 'Ghen tị' when 8 then 'Xấu hổ' when 9 then 'Chán nản'
      else name end
    where user_id = '${B.id}';
    update public.note_kinds set name = case position
      when 1 then 'Nhắc mình' when 2 then 'Động viên' when 3 then 'Biết ơn'
      else name end
    where user_id = '${B.id}';
    alter table public.categories enable trigger user;
    alter table public.moods enable trigger user;
    alter table public.note_kinds enable trigger user;
  end $$`)
}

const docker = readDocker()
const tokenHash = createHash('sha256').update(BACKUP_TOKEN).digest('hex')

deleteTestUsers() // tài khoản sót lại nếu lần chạy trước bị ngắt
try {
  // Database chỉ lưu bản băm của mã sao lưu.
  runSql(`insert into public.backup_access (token_hash) values ('${tokenHash}')
    on conflict (id) do update set token_hash = excluded.token_hash`)
  const A = await signUp(EMAIL_A, 'Thử A')
  const B = await signUp(EMAIL_B, 'Thử B')

  const [startA, startB] = await Promise.all([snapshot(A), snapshot(B)])
  const { id, flower_taps: _ft, apple_drops: _ad, daily_note_day: _dnd, month_greeted: _mg, ...profileA } = await must(A.client.from('profiles').select().single())
  await run(A, B)
  await must(A.client.from('profiles').update(profileA).eq('id', id)) // trả lại tên và ảnh đại diện
  await Promise.all([cleanUp(A), cleanUp(B)])
  const [endA, endB] = await Promise.all([snapshot(A), snapshot(B)])
  report(startA === endA && startB === endB, 'Dữ liệu của A và B trở lại như trước khi kiểm tra')

  console.log('\n21. Tự xóa tài khoản (delete_my_account) và giới hạn max_users = 20')
  const [settingsRow] = runSql('select max_users from public.app_settings where id = 1')
  report(settingsRow?.max_users === 20, 'app_settings.max_users đã nâng lên 20', JSON.stringify(settingsRow))

  const guest = createClient(docker.apiUrl, docker.anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  await checkBlocked('Người chưa đăng nhập không gọi được delete_my_account', guest.rpc('delete_my_account'), '42501', [])

  const C = await signUp('thu-c@example.com', 'Thử C')
  const [catC] = await must(C.client.from('categories').select('id').eq('is_default', true))
  await must(C.client.from('entries').insert({ category_id: catC.id, title: 'Sắp xóa', content_text: 'Nội dung thử' }).select())
  await must(C.client.rpc('delete_my_account'))
  const [leftUsers] = runSql(`select count(*)::int as c from auth.users where id = '${C.id}'`)
  const [leftProfiles] = runSql(`select count(*)::int as c from public.profiles where id = '${C.id}'`)
  const [leftEntries] = runSql(`select count(*)::int as c from public.entries where user_id = '${C.id}'`)
  const [keepAB] = runSql(`select count(*)::int as c from auth.users where id in ('${A.id}', '${B.id}')`)
  report(
    leftUsers.c === 0 && leftProfiles.c === 0 && leftEntries.c === 0 && keepAB.c === 2,
    'delete_my_account xóa sạch tài khoản C và toàn bộ dữ liệu liên quan, giữ nguyên A và B',
    JSON.stringify({ leftUsers, leftProfiles, leftEntries, keepAB }),
  )
} finally {
  deleteTestUsers()
  runSql(`delete from auth.users where email = 'thu-c@example.com'`)
  runSql('delete from public.backup_access where id = 1') // không còn mã nào lấy được dữ liệu trong Docker
}

console.log(failCount === 0 ? '\nTất cả đều ĐẠT' : `\nCó ${failCount} mục LỖI`)
process.exitCode = failCount === 0 ? 0 : 1
