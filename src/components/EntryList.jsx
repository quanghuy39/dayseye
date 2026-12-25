// Danh sách bài đã hoàn thành, chia nhóm theo tháng.
import { Link } from 'react-router'
import { formatMonth, formatWeekday, isOnTime } from '../lib/dates.js'
import CategoryTag, { LateTag } from './CategoryTag.jsx'
import { FlowerIcon } from './Flower.jsx'

// Gộp các bài liền nhau cùng tháng thành một nhóm. Danh sách đã xếp sẵn theo ngày.
function groupByMonth(entries) {
  const groups = []
  for (const entry of entries) {
    const month = entry.entry_date.slice(0, 7)
    if (groups.at(-1)?.month !== month) groups.push({ month, entries: [] })
    groups.at(-1).entries.push(entry)
  }
  return groups
}

export function DayNumber({ day }) {
  return (
    <span className="w-8.5 shrink-0 text-center text-[22px] leading-[1.1] font-bold md:w-13 md:text-2xl md:leading-[1.2]">
      {Number(day.slice(8))}
      <span className="block text-xs font-normal text-ink-soft md:text-[13px]">{formatWeekday(day)}</span>
    </span>
  )
}

function EntryRow({ entry, listSearch }) {
  const { category, mood } = entry
  const isLate = !isOnTime(entry.published_at, entry.entry_date)

  return (
    <li>
      {/* listSearch: từ khóa và bộ lọc đang dùng, để đọc bài xong quay lại vẫn còn. */}
      <Link
        to={`/nhat-ky/${entry.id}`}
        state={{ listSearch }}
        className="flex items-center gap-3.5 rounded-[20px] bg-card px-4 py-3.5 md:gap-5 md:px-5"
      >
        <DayNumber day={entry.entry_date} />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5 md:flex-row md:items-center md:gap-5">
          <span className="min-w-0 md:flex-1">
            <strong className="line-clamp-2 font-semibold wrap-anywhere md:line-clamp-1 md:text-base">
              {entry.title.trim() || 'Không có tiêu đề'}
            </strong>
            <span className="hidden truncate text-sm text-ink-soft md:block">{entry.content_text}</span>
          </span>
          <span className="flex min-w-0 flex-wrap gap-1.5 md:shrink-0 md:gap-3">
            {isLate && <LateTag />}
            <CategoryTag {...category} />
          </span>
        </span>
        {mood ? (
          <span title={mood.name} className="shrink-0">
            <FlowerIcon {...mood} size={36} />
            <span className="sr-only">Cảm xúc {mood.name}</span>
          </span>
        ) : (
          <span className="w-9 shrink-0" />
        )}
      </Link>
    </li>
  )
}

export default function EntryList({ entries, today, listSearch }) {
  return groupByMonth(entries).map(({ month, entries: monthEntries }) => (
    <section key={month} className="mt-4.5">
      <h2 className="mb-2.5 text-[17px] font-semibold">
        {/* Tháng của năm nay thì không cần ghi năm. */}
        {month.slice(0, 4) === today.slice(0, 4) ? formatMonth(month).split(',')[0] : formatMonth(month)}
      </h2>
      <ul className="flex flex-col gap-2.5">
        {monthEntries.map((entry) => (
          <EntryRow key={entry.id} entry={entry} listSearch={listSearch} />
        ))}
      </ul>
    </section>
  ))
}
