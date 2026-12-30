// Danh sách bài đã hoàn thành, mỗi tháng là một trang sổ. links là các link ở góc phải trang sổ đầu tiên.
import { Link } from 'react-router'
import { formatMonth, formatWeekday, isOnTime } from '../lib/dates.js'
import CategoryTag, { LateTag } from './CategoryTag.jsx'
import EntryTitle, { formatEntryTime } from './EntryTitle.jsx'
import { FlowerIcon } from './Flower.jsx'
import Notebook from './Notebook.jsx'
import PressedFlower from './PressedFlower.jsx'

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

// Gộp các bài liền nhau cùng ngày thành một khối. Danh sách đã xếp sẵn theo entry_date DESC.
function groupByDay(entries) {
  const groups = []
  for (const entry of entries) {
    const day = entry.entry_date
    if (groups.at(-1)?.day !== day) groups.push({ day, entries: [] })
    groups.at(-1).entries.push(entry)
  }
  return groups
}

export function DayNumber({ day }) {
  return (
    <span className="w-8.5 shrink-0 text-center text-[22px] leading-[1.1] font-bold text-date md:w-14.5 md:text-[26px] md:leading-[1.15]">
      {Number(day.slice(8))}
      <span className="block text-xs font-normal text-ink-soft md:text-[13px]">{formatWeekday(day)}</span>
    </span>
  )
}

function EntryLinkContent({ entry, moodMap }) {
  const { category, mood } = entry
  const isLate = !isOnTime(entry.published_at, entry.entry_date)
  const time = formatEntryTime(entry.published_at)
  const cleanTitle = entry.title.trim()
  // Chỉ hiển thị thêm các cảm xúc phụ khi bài có tiêu đề; bài không tiêu đề chỉ hiện cảm xúc chủ đạo.
  const secondaryMoods =
    cleanTitle && mood && moodMap
      ? (entry.secondary_mood_ids ?? [])
          .map((id) => moodMap.get(id))
          .filter((item) => item && item.id !== mood.id)
      : []
  const moodNames = mood ? [mood.name, ...secondaryMoods.map((m) => m.name)].join(', ') : undefined
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-5">
        <span className="min-w-0 lg:flex-1">
          {time ? (
            <span className="block text-[16.5px] leading-tight font-bold tabular-nums text-(--entry-time) md:text-[17.5px]">
              {time}
            </span>
          ) : (
            <strong className={cleanTitle ? 'line-clamp-2 font-semibold wrap-anywhere md:line-clamp-1 md:text-[17px]' : 'flex items-center font-semibold md:text-[17px]'}>
              <EntryTitle title={entry.title} />
            </strong>
          )}
          {time && cleanTitle && (
            <strong className="mt-0.5 line-clamp-2 block text-[15px] leading-snug font-semibold wrap-anywhere text-ink md:line-clamp-1 md:text-[16px]">
              {cleanTitle}
            </strong>
          )}
          <span className="mt-0.5 line-clamp-2 block text-[13.5px] text-ink-soft md:line-clamp-1 md:truncate md:text-sm">
            {entry.content_text}
          </span>
        </span>
        <span className="flex min-w-0 flex-wrap gap-1.5 lg:shrink-0 lg:gap-3">
          {isLate && <LateTag />}
          <CategoryTag {...category} />
        </span>
      </span>
      {/* Bài không chọn cảm xúc thì chừa trống đúng chỗ của bông hoa. Hoa phụ xếp cột dọc để không đè nhãn Loại. */}
      <span title={moodNames} className="flex min-w-13 shrink-0 items-center justify-end gap-1 md:min-w-19">
        {mood && (
          <>
            {secondaryMoods.length > 0 && (
              <span className="flex flex-col items-center -space-y-1" aria-hidden="true">
                {secondaryMoods.slice(0, 3).map((item) => (
                  <span key={item.id} title={item.name} className="leading-none">
                    <FlowerIcon {...item} size={19} />
                  </span>
                ))}
                {secondaryMoods.length > 3 && (
                  <span className="pt-0.5 text-[10px] leading-none font-bold text-ink-soft">
                    +{secondaryMoods.length - 3}
                  </span>
                )}
              </span>
            )}
            <span className="w-13 shrink-0 md:w-16">
              <PressedFlower id={entry.id} {...mood} />
            </span>
            <span className="sr-only">Cảm xúc {moodNames}</span>
          </>
        )}
      </span>
    </>
  )
}

function EntryRow({ entry, moodMap, listSearch, noTopBorder }) {
  if (entry._corrupted) {
    return (
      <li className={noTopBorder ? '' : 'border-t border-line'}>
        <div className="flex min-h-23.5 items-center gap-3 py-2.5 md:gap-5.5">
          <DayNumber day={entry.entry_date} />
          <span className="min-w-0 flex-1">
            <strong className="block font-semibold md:text-[17px]">Không mở khóa được bài này</strong>
            <span className="mt-0.5 block text-[13.5px] text-ink-soft md:text-sm">
              Bài vẫn được giữ nguyên. Hãy báo người quản lý web.
            </span>
          </span>
        </div>
      </li>
    )
  }
  return (
    <li className={noTopBorder ? '' : 'border-t border-line'}>
      {/* listSearch: từ khóa và bộ lọc đang dùng, để đọc bài xong quay lại vẫn còn. */}
      <Link
        to={`/nhat-ky/${entry.id}`}
        state={{ listSearch }}
        className="flex min-h-23.5 items-center gap-3 py-2.5 md:gap-5.5 lg:py-0"
      >
        <DayNumber day={entry.entry_date} />
        <EntryLinkContent entry={entry} moodMap={moodMap} />
      </Link>
    </li>
  )
}

function DayGroupRow({ day, entries, moodMap, listSearch }) {
  return (
    <li data-guide="day-group" className="-mx-3 my-1.5 flex items-start gap-3 rounded-[18px] bg-(--journal-day-group) px-3 py-1.5 md:gap-5.5">
      <div className="flex w-8.5 shrink-0 flex-col items-center pt-3 md:w-14.5">
        <DayNumber day={day} />
        <span className="mt-1.5 inline-block rounded-[10px] bg-[#dde3b5] px-1.75 text-[13px] leading-5 font-semibold whitespace-nowrap text-[#23211d]">
          {entries.length} bài
        </span>
      </div>
      <div className="min-w-0 flex-1">
        {entries.map((entry, idx) =>
          entry._corrupted ? (
            <div
              key={entry.id}
              className={`flex min-h-20 items-center gap-3 py-2 md:gap-5.5 ${
                idx > 0 ? 'border-t border-dashed border-[#cdbf97] in-data-[scene=toi]:border-line' : ''
              }`}
            >
              <span className="min-w-0 flex-1">
                <strong className="block font-semibold md:text-[17px]">Không mở khóa được bài này</strong>
                <span className="mt-0.5 block text-[13.5px] text-ink-soft md:text-sm">
                  Bài vẫn được giữ nguyên. Hãy báo người quản lý web.
                </span>
              </span>
            </div>
          ) : (
            <Link
              key={entry.id}
              to={`/nhat-ky/${entry.id}`}
              state={{ listSearch }}
              className={`flex min-h-20 items-center gap-3 py-2 md:gap-5.5 ${
                idx > 0 ? 'border-t border-dashed border-[#cdbf97] in-data-[scene=toi]:border-line' : ''
              }`}
            >
              <EntryLinkContent entry={entry} moodMap={moodMap} />
            </Link>
          ),
        )}
      </div>
    </li>
  )
}

export default function EntryList({ entries, moods, today, listSearch, links }) {
  const moodMap = moods ? new Map(moods.map((item) => [item.id, item])) : null
  return groupByMonth(entries).map(({ month, entries: monthEntries }, index) => {
    const dayGroups = groupByDay(monthEntries)
    return (
      <Notebook
        key={month}
        // Tháng của năm nay thì không cần ghi năm.
        title={month.slice(0, 4) === today.slice(0, 4) ? formatMonth(month).split(',')[0] : formatMonth(month)}
        aside={index === 0 && links}
      >
        <ul>
          {dayGroups.map(({ day, entries: dayEntries }, groupIndex) =>
            dayEntries.length > 1 ? (
              <DayGroupRow key={day} day={day} entries={dayEntries} moodMap={moodMap} listSearch={listSearch} />
            ) : (
              <EntryRow
                key={dayEntries[0].id}
                entry={dayEntries[0]}
                moodMap={moodMap}
                listSearch={listSearch}
                noTopBorder={groupIndex > 0 && dayGroups[groupIndex - 1].entries.length > 1}
              />
            ),
          )}
        </ul>
      </Notebook>
    )
  })
}
