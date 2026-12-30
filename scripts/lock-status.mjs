// Đọc trạng thái khóa nhật ký của các tài khoản ở chế độ chỉ đọc (--read-only).
// Chỉ in tên hiển thị, đã khóa xong chưa, và số dòng chữ thường còn lại ở mỗi bảng. KHÔNG in nội dung hay email.
//   npm run lock-status            đọc dự án Supabase thật
//   npm run lock-status -- --docker đọc Supabase trong Docker
import { execSync } from 'node:child_process'

const isDocker = process.argv.includes('--docker')
const target = isDocker ? '' : '--remote'

const sql = `
select
  p.display_name as "Tên",
  case
    when k.id is null then 'Chưa bật khóa'
    when k.locked_at is not null then 'Đã khóa xong'
    else 'Đang khóa dở'
  end as "Trạng thái",
  (select count(*)::int from public.entries e where e.user_id = p.id and (
    (e.title <> '' and e.title not like 'enc1:%')
    or (e.content_text <> '' and e.content_text not like 'enc1:%')
    or (e.content is not null and (e.content - 'draftKey') <> '{}'::jsonb and not (e.content ? 'enc' and (e.content ->> 'enc') like 'enc1:%'))
  )) as entries,
  (select count(*)::int from public.entry_versions v where v.user_id = p.id and (
    (v.title <> '' and v.title not like 'enc1:%')
    or (v.content_text <> '' and v.content_text not like 'enc1:%')
    or (v.content is not null and (v.content - 'draftKey') <> '{}'::jsonb and not (v.content ? 'enc' and (v.content ->> 'enc') like 'enc1:%'))
  )) as versions,
  (select count(*)::int from public.answers a where a.user_id = p.id and a.content <> '' and a.content not like 'enc1:%') as answers,
  (select count(*)::int from public.letters l where l.user_id = p.id and (
    (l.title <> '' and l.title not like 'enc1:%')
    or (l.reply is not null and l.reply <> '' and l.reply not like 'enc1:%')
  )) as letters,
  (select count(*)::int from public.letter_contents lc where lc.user_id = p.id and lc.content <> '' and lc.content not like 'enc1:%') as letter_body,
  (select count(*)::int from public.drafts d where d.user_id = p.id and (
    (d.title <> '' and d.title not like 'enc1:%')
    or (d.content <> '' and d.content not like 'enc1:%')
  )) as drafts,
  (select count(*)::int from public.notes n where n.user_id = p.id and n.content <> '' and n.content not like 'enc1:%') as notes,
  (select count(*)::int from public.achievements ac where ac.user_id = p.id and (
    (ac.title <> '' and ac.title not like 'enc1:%')
    or (ac.detail <> '' and ac.detail not like 'enc1:%')
  )) as achievements,
  (select count(*)::int from public.categories c where c.user_id = p.id and c.name <> '' and c.name not like 'enc1:%') as categories,
  (select count(*)::int from public.moods m where m.user_id = p.id and m.name <> '' and m.name not like 'enc1:%') as moods,
  (select count(*)::int from public.note_kinds nk where nk.user_id = p.id and nk.name <> '' and nk.name not like 'enc1:%') as note_kinds
from public.profiles p
left join public.user_keys k on k.user_id = p.id and k.status = 'active'
order by p.display_name;
`

const command = `npx supabase db query ${target} --read-only --output-format json`
const output = execSync(command, { input: sql, encoding: 'utf8', stdio: 'pipe' })
const start = output.indexOf('{')
const rows = start === -1 ? [] : (JSON.parse(output.slice(start)).rows ?? [])
console.log(`Trạng thái khóa nhật ký (${isDocker ? 'Docker' : 'dự án thật'}):`)
console.table(rows)
