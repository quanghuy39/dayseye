// Tạo nội dung hai file tải về máy từ dữ liệu của exportData.js: .html để đọc và .json để lưu trữ.
// Chỉ nhận dữ liệu rồi trả về chuỗi, không gọi Supabase, nên kiểm tra được bằng npm test.
import { formatFullDay, formatWeekdayName, isOnTime, toDay } from './dates.js'

const FORMAT_VERSION = 1 // tăng lên khi đổi cấu trúc file .json

// Ví dụ "nhat-ky-2026-12-25.html", ngày theo giờ Hà Nội.
export function getFileName(date, extension) {
  return `nhat-ky-${toDay(date)}.${extension}`
}

export function countItems({ entries, answers, letters, entryDrafts, textDrafts, notes = [], achievements = [] }) {
  return {
    entries: entries.length,
    answers: answers.length,
    letters: letters.length,
    drafts: entryDrafts.length + textDrafts.length,
    notes: notes.length,
    achievements: achievements.length,
  }
}

// Đổi các ký tự đặc biệt của HTML, để chữ như <script> hiện ra là chữ chứ không chạy thành lệnh.
// Mọi chữ người dùng gõ đều phải qua hàm này.
const SPECIAL = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => SPECIAL[character])
}

// Xếp từ cũ đến mới. getKey trả về ngày hoặc giờ dạng chữ của một dòng, trùng nhau thì xếp theo id.
function sortOldFirst(rows, getKey) {
  return [...rows].sort((a, b) => {
    const [first, second] = [getKey(a) + a.id, getKey(b) + b.id]
    return first < second ? -1 : 1
  })
}
const sortEntries = (entries) => sortOldFirst(entries, (entry) => `${entry.entry_date} ${entry.published_at} `)
const sortAnswers = (answers) => sortOldFirst(answers, (answer) => answer.question_date)
const sortLetters = (letters) => sortOldFirst(letters, (letter) => letter.created_at)
const sortDrafts = (drafts) => sortOldFirst(drafts, (draft) => draft.updated_at)
const sortNotes = (notes = []) => sortOldFirst(notes, (note) => note.created_at)
const sortAchievements = (achievements = []) => sortOldFirst(achievements, (item) => `${item.happened_on} ${item.created_at} `)

// FILE .JSON
export function buildJson(data, { name, date }) {
  const file = {
    format: 'dayseye',
    version: FORMAT_VERSION,
    exported_at: date.toISOString(),
    name,
    unopened_letters: data.unopenedCount, // chỉ có số thư chưa mở, không có tiêu đề và nội dung
    categories: data.categories,
    moods: data.moods,
    note_kinds: data.noteKinds ?? [],
    entries: sortEntries(data.entries),
    answers: sortAnswers(data.answers),
    letters: sortLetters(data.letters),
    notes: sortNotes(data.notes),
    achievements: sortAchievements(data.achievements),
    drafts: { entries: sortDrafts(data.entryDrafts), texts: sortDrafts(data.textDrafts) },
  }
  return JSON.stringify(file, null, 2)
}

// FILE .HTML

// Màu của file này viết riêng ở đây, vì file mở được khi không có web. 6 màu chữ giống bản sáng trong index.css.
// Dòng Content-Security-Policy: không cho file chạy lệnh hay tải gì từ mạng.
const HEAD = `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<style>
:root { color-scheme: light; }
body { max-width: 760px; margin: 0 auto; padding: 36px clamp(18px, 6vw, 64px); background: #fffdf6; color: #23211d;
  font: 16px/1.7 'Plus Jakarta Sans', system-ui, sans-serif; overflow-wrap: anywhere; }
h1 { margin: 0; font-size: 28px; line-height: 1.3; }
h2 { margin: 36px 0 6px; padding-bottom: 6px; border-bottom: 2px solid #fdbb2e; font-size: 22px; }
h3 { margin: 22px 0 2px; font-size: 17px; }
small { display: block; color: #6b675f; font-size: 14px; }
nav { margin-top: 12px; }
nav a { margin-right: 16px; color: #2a5ca0; }
.text { margin-top: 8px; white-space: pre-wrap; }
.text p { min-height: 1.7em; margin: 0 0 10px; }
.text ul { margin: 0 0 10px; padding-left: 1.4em; }
.text li p { margin: 0; }
.draft { padding-left: 16px; border-left: 4px solid #dad7cd; }
[data-color='do'] { color: #9a3b26; }
[data-color='cam'] { color: #925400; }
[data-color='xanh-la'] { color: #58690f; }
[data-color='xanh-duong'] { color: #2a5ca0; }
[data-color='tim'] { color: #6a45b5; }
@media print { body { max-width: none; padding: 0; background: none; } nav { display: none; } h2, h3, small { break-after: avoid; } }
</style>`

const NO_TITLE = 'Không có tiêu đề'
const formatDayOf = (time) => formatFullDay(toDay(new Date(time)))
const formatDayWithName = (day) => `${formatWeekdayName(day)}, ${formatFullDay(day)}`

// title và detail là chữ thường, body là HTML đã an toàn.
function buildItem(title, detail, body, className = '') {
  return `<article class="${className}"><h3>${escapeHtml(title)}</h3><small>${escapeHtml(detail)}</small>${body}</article>`
}
const buildText = (text) => `<div class="text">${escapeHtml(text)}</div>`

// toHtml(content, text) đổi nội dung của ô soạn thảo thành HTML, truyền từ ngoài vào vì cần có trình duyệt.
export function buildHtml(data, { name, date, toHtml }) {
  const buildContent = (entry) => `<div class="text">${toHtml(entry.content, entry.content_text)}</div>`

  function buildEntry(entry) {
    const details = [formatDayWithName(entry.entry_date), entry.category?.name, entry.mood?.name]
    if (!isOnTime(entry.published_at, entry.entry_date)) details.push(`Viết bù ngày ${formatDayOf(entry.published_at)}`)
    const detail = details.filter(Boolean).map((text) => `${text}.`).join(' ')
    return buildItem(entry.title.trim() || NO_TITLE, detail, buildContent(entry))
  }

  function buildAnswer({ question, question_date: day, content }) {
    return buildItem(question.text, formatDayWithName(day), buildText(content))
  }

  function buildLetter(letter) {
    const details = [`Viết ${formatDayOf(letter.created_at)}`, `mở ${formatDayOf(letter.opened_at)}`]
    if (letter.mood?.name) details.push(`cảm xúc lúc viết: ${letter.mood.name}`)
    const detail = details.join(', ')
    const replyMood = letter.reply_mood?.name ? ` (${letter.reply_mood.name})` : ''
    const reply = letter.reply
      ? `<div class="text"><strong>Phản hồi, ${formatDayOf(letter.replied_at)}${escapeHtml(replyMood)}:</strong> ${escapeHtml(letter.reply)}</div>`
      : ''
    return buildItem(letter.title, detail, buildText(letter.content) + reply)
  }

  function buildEntryDraft(entry) {
    const detail = `Nháp nhật ký, ngày ${formatFullDay(entry.entry_date)}`
    return buildItem(entry.title.trim() || NO_TITLE, detail, buildContent(entry), 'draft')
  }

  function buildTextDraft(draft) {
    const { kind, question_date: day, open_date: openDay } = draft
    let title = draft.title.trim() || NO_TITLE
    let detail = openDay ? `Nháp thư, ngày mở ${formatFullDay(openDay)}` : 'Nháp thư, chưa chọn ngày mở'
    if (kind === 'answer') {
      title = draft.question?.text ?? 'Câu hỏi của ngày'
      detail = `Nháp câu trả lời, ngày ${formatFullDay(day)}`
    }
    if (kind === 'reply') {
      title = `Phản hồi thư “${draft.letter_title}”`
      detail = `Nháp phản hồi, lưu lần cuối ${formatDayOf(draft.updated_at)}`
    }
    return buildItem(title, detail, buildText(draft.content), 'draft')
  }

  function buildNote(note) {
    const details = [note.kind?.name, formatDayOf(note.created_at)].filter(Boolean).join(', ')
    return buildItem(note.kind?.name || 'Lời nhắc', details, buildText(note.content))
  }

  function buildAchievement(item) {
    const detail = formatDayWithName(item.happened_on)
    return buildItem(item.title, detail, item.detail ? buildText(item.detail) : '')
  }

  // Nhật ký chia theo tháng, mỗi tháng một tiêu đề.
  let month = ''
  const entries = sortEntries(data.entries).map((entry) => {
    const newMonth = entry.entry_date.slice(0, 7)
    if (newMonth === month) return buildEntry(entry)
    month = newMonth
    return `<h2>Nhật ký, tháng ${Number(month.slice(5))}/${month.slice(0, 4)}</h2>${buildEntry(entry)}`
  })
  const drafts = [...sortDrafts(data.entryDrafts).map(buildEntryDraft), ...sortDrafts(data.textDrafts).map(buildTextDraft)]

  const sections = [
    { id: 'nhat-ky', label: 'Nhật ký', items: entries },
    { id: 'cau-tra-loi', label: 'Câu trả lời', items: ['<h2>Câu trả lời</h2>', ...sortAnswers(data.answers).map(buildAnswer)] },
    { id: 'thu', label: 'Thư', items: ['<h2>Thư đã mở</h2>', ...sortLetters(data.letters).map(buildLetter)] },
    { id: 'loi-nhac', label: 'Lời nhắc', items: ['<h2>Lời nhắc</h2>', ...sortNotes(data.notes).map(buildNote)] },
    { id: 'thanh-tuu', label: 'Thành tựu', items: ['<h2>Thành tựu</h2>', ...sortAchievements(data.achievements).map(buildAchievement)] },
    { id: 'ban-nhap', label: 'Bản nháp', items: ['<h2>Bản nháp</h2>', ...drafts] },
  ].filter(({ id, items }) => items.length > (id === 'nhat-ky' ? 0 : 1)) // bỏ phần không có gì

  const counts = countItems(data)
  const title = escapeHtml(name ? `Nhật ký của ${name}` : 'Nhật ký')
  const extraCounts = [
    counts.notes > 0 ? `${counts.notes} lời nhắc` : '',
    counts.achievements > 0 ? `${counts.achievements} thành tựu` : '',
  ]
    .filter(Boolean)
    .join(', ')
  return `<!DOCTYPE html>
<html lang="vi">
<head>
${HEAD}
<title>${title}</title>
</head>
<body>
<h1>${title}</h1>
<small>Tải ngày ${formatFullDay(toDay(date))}. ${counts.entries} bài, ${counts.answers} câu trả lời, ${counts.letters} thư đã mở, ${counts.drafts} bản nháp${extraCounts ? `, ${extraCounts}` : ''}.</small>
<nav>${sections.map(({ id, label }) => `<a href="#${id}">${label}</a>`).join(' ')}</nav>
${sections.map(({ id, items }) => `<section id="${id}">\n${items.join('\n')}\n</section>`).join('\n')}
</body>
</html>
`
}
