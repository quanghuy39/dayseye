// Kiểm tra phân quyền của database. Chạy: npm run test:db
// Script chỉ dùng khóa công khai và gọi thẳng API, giống một người dùng cố lấy dữ liệu của người khác.
// Mọi dữ liệu tạo ra đều bắt đầu bằng MARK, script tự xóa khi xong. Chạy lại nhiều lần được.
import { createClient } from '@supabase/supabase-js'

const MARK = '[test:db]'
const env = process.env
const TABLES = ['profiles', 'categories', 'moods', 'entries', 'answers', 'letters', 'letter_contents']

let failCount = 0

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
  return createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

// Đăng nhập tài khoản thử, chưa có thì tạo mới.
async function login(email, password, name) {
  const client = connect()
  let { data, error } = await client.auth.signInWithPassword({ email, password })
  if (error?.code === 'invalid_credentials') {
    const options = { data: { display_name: name } }
    ;({ data, error } = await client.auth.signUp({ email, password, options }))
  }
  if (error) throw new Error(`Không đăng nhập được ${name}: ${error.message}`)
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
  await must(client.from('entries').delete().like('title', `${MARK}%`))
  await Promise.all([
    must(client.from('categories').delete().like('name', `${MARK}%`)),
    must(client.from('answers').delete().like('content', `${MARK}%`)),
    must(client.from('letters').delete().like('title', `${MARK}%`)),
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
  report(names === 'Vui, Bình yên, Bình thường, Buồn, Lo lắng', 'Có đúng 5 cảm xúc', names)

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
  const letter = (openDate) => ({ p_title: `${MARK} thư`, p_content: 'nội dung kín', p_open_date: openDate })
  const letterId = await checkAllowed('Tạo thư mở ngày mai', a.rpc('create_letter', letter(day(1))), Boolean)
  await checkBlocked('Không tạo được thư mở hôm nay', a.rpc('create_letter', letter(day())), 'P0001', [A])
  await checkAllowed('Chính chủ thấy tiêu đề', a.from('letters').select().eq('id', letterId))
  const noRow = (rows) => rows.length === 0
  await checkAllowed('Chính chủ không đọc được nội dung', a.from('letter_contents').select().eq('letter_id', letterId), noRow)
  await checkAllowed('Không lấy được nội dung qua bảng letters',
    a.from('letters').select('id, letter_contents(content)').eq('id', letterId),
    ([row]) => !JSON.stringify(row).includes('nội dung kín'))
  await checkBlocked('Không mở được', a.rpc('open_letter', { p_letter_id: letterId }), 'P0001', [A])
  await checkBlocked('Không phản hồi được', a.rpc('save_reply', { p_letter_id: letterId, p_reply: 'x' }), 'P0001', [A])
  await checkBlocked('Không đổi được ngày mở', a.from('letters').update({ open_date: day() }).eq('id', letterId).select(), '42501', [A])
  await checkBlocked('Không sửa được nội dung', a.from('letter_contents').update({ content: 'x' }).eq('letter_id', letterId).select(), '42501', [A])
  await checkBlocked('Không thêm thẳng vào bảng thư',
    a.from('letters').insert({ user_id: A.id, title: MARK, open_date: day() }).select(), '42501', [A])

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
    profiles: { display_name: 'x' }, categories: { name: 'x' }, moods: { name: 'x' }, entries: { title: 'x' },
    answers: { content: 'x' }, letters: { title: 'x' }, letter_contents: { content: 'x' },
  }
  // Bảng không cấp quyền sửa hoặc xóa cho ai thì báo thiếu quyền, bảng còn lại thì RLS trả về 0 dòng.
  const noUpdate = ['letters', 'letter_contents']
  const noDelete = ['profiles', 'moods', 'letter_contents']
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
    categories: { user_id: A.id, name: MARK, color: '#C9DDF5' },
    moods: { user_id: A.id, name: MARK, flower: 'cuc', color: '#FDBB2E', face: 'cuoi' },
    entries: { ...newEntry, user_id: A.id },
    answers: { user_id: A.id, question_date: day(-3), content: MARK },
    letters: { user_id: A.id, title: MARK, open_date: day(1) },
    letter_contents: { user_id: A.id, letter_id: letterId, content: MARK },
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
  await Promise.all([...TABLES, 'questions', 'app_settings'].map(async (table) => {
    const { error } = await guest.from(table).select()
    report(error?.code === '42501', `Không đọc được ${table}`, error?.message ?? 'đọc được')
  }))
  await checkAllowed('Gọi được signup_open, chỉ trả về đúng hoặc sai', guest.rpc('signup_open'), (open) => typeof open === 'boolean')
  await checkBlocked('Không gọi được get_question_start_date', guest.rpc('get_question_start_date'), '42501', [])
  await checkBlocked('Không tạo được thư', guest.rpc('create_letter', letter(day(1))), '42501', both)

  console.log('\nDọn dẹp')
  await checkAllowed('A xóa được thư còn niêm phong', a.from('letters').delete().eq('id', letterId).select())
  await checkAllowed('A xóa được bài', a.from('entries').delete().eq('id', entry.id).select())
}

const [A, B] = await Promise.all([
  login(env.TEST_A_EMAIL, env.TEST_A_PASSWORD, 'Thử A'),
  login(env.TEST_B_EMAIL, env.TEST_B_PASSWORD, 'Thử B'),
])
await Promise.all([cleanUp(A), cleanUp(B)]) // dữ liệu sót lại nếu lần chạy trước bị ngắt
const manual = await must(A.client.from('answers').select('id').gte('question_date', day(-4)))
if (manual.length > 0) {
  throw new Error('Tài khoản A đang có câu trả lời tự viết trong 4 ngày gần đây. Xóa đi rồi chạy lại.')
}

const [startA, startB] = await Promise.all([snapshot(A), snapshot(B)])
const { id, ...profileA } = await must(A.client.from('profiles').select().single())
try {
  await run(A, B)
} finally {
  await must(A.client.from('profiles').update(profileA).eq('id', id)) // trả lại tên và ảnh đại diện
  await Promise.all([cleanUp(A), cleanUp(B)])
}
const [endA, endB] = await Promise.all([snapshot(A), snapshot(B)])
report(startA === endA && startB === endB, 'Dữ liệu của A và B trở lại như trước khi kiểm tra')

console.log(failCount === 0 ? '\nTất cả đều ĐẠT' : `\nCó ${failCount} mục LỖI`)
process.exitCode = failCount === 0 ? 0 : 1
