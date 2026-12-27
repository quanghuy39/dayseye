// Trang "Đã xóa gần đây" kiểu góc vườn mùa thu (mục 2.27).
// Phần đang mở nằm trên địa chỉ: /da-xoa và /da-xoa?phan=thu
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import TrashList from '../components/TrashList.jsx'
import TrashScene from '../components/TrashScene.jsx'
import { formatFullDay, formatLongDate, fromDay, toDay } from '../lib/dates.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { getTrash, purgeEntry, restoreEntry } from '../lib/entries.js'
import { getTrashedLetters, purgeLetter, restoreLetter } from '../lib/letters.js'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { useNow } from '../lib/useNow.js'

const PARTS = [
  { value: 'nhat-ky', label: 'Nhật ký' },
  { value: 'thu', label: 'Thư' },
]

export default function TrashPage() {
  const now = useNow()
  const today = toDay(now)
  const { reloadDueLetters } = useDueLetters()
  const { refresh: refreshMemories } = useMemoriesBadge()
  const [params, setParams] = useSearchParams()
  const part = params.get('phan') === 'thu' ? 'thu' : 'nhat-ky'
  const [count, setCount] = useState(0)

  function describeRestoredLetter(letter) {
    if (letter.opened_at) return ''
    if (letter.open_date <= today) return ' Thư đã đến ngày mở.'
    return ` Thư vẫn niêm phong đến ngày ${formatFullDay(letter.open_date)}.`
  }

  return (
    <main className="trash-page relative min-h-dvh overflow-x-clip bg-(--trash-back) px-4.5 pt-[calc(24px+env(safe-area-inset-top))] pb-[calc(220px+env(safe-area-inset-bottom))] text-(--trash-text) md:pt-8 md:pr-8 md:pb-52 md:pl-[calc(272px+var(--safe-left))]">
      <TrashScene kind={part} isEmpty={count === 0} />

      <div className="relative z-1 mx-auto max-w-[940px] md:mx-0">
        <h1 className="text-[28px] leading-[1.2] font-bold md:text-[32px]">Đã xóa gần đây</h1>
        <p className="mt-1.5 max-w-[68ch] text-[15px] leading-relaxed text-(--trash-text-soft)">
          Bài và thư đã xóa được giữ 30 ngày, sau đó mất hẳn. Càng gần hết hạn, hoa càng héo và lá phủ lên thư càng
          nhiều.
        </p>

        <div role="group" aria-label="Chọn phần" className="mt-4.5 mb-1 inline-flex gap-1 rounded-[28px] bg-card p-1.25">
          {PARTS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={part === value}
              onClick={() => setParams(value === 'thu' ? { phan: 'thu' } : {}, { replace: true })}
              className={`min-h-11.5 rounded-[23px] px-5.5 font-semibold ${
                part === value ? 'bg-brand text-on-brand' : 'press-soft text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {part === 'nhat-ky' && (
          <TrashList
            key="nhat-ky"
            kind="nhat-ky"
            now={now}
            load={getTrash}
            restore={restoreEntry}
            purge={purgeEntry}
            onChanged={refreshMemories}
            onCountChange={setCount}
            emptyTitle="Không có bài nào ở đây"
            emptyText="Bài bạn xóa sẽ nằm ở góc vườn này 30 ngày, lấy lại lúc nào cũng được."
            purgeText="Bài và các bản cũ của bài sẽ mất hẳn, không khôi phục được."
            getRestoredText={(entry) => (entry.status === 'draft' ? ' Bài nằm trong danh sách bản nháp.' : '')}
            renderDetails={(entry) => (
              <>
                {entry.content_text && <span className="block truncate">{entry.content_text}</span>}
                <span className="block">
                  {entry.status === 'draft' && 'Bản nháp, '}
                  {formatLongDate(fromDay(entry.entry_date))}
                </span>
              </>
            )}
          />
        )}
        {part === 'thu' && (
          <TrashList
            key="thu"
            kind="thu"
            now={now}
            load={getTrashedLetters}
            restore={restoreLetter}
            purge={purgeLetter}
            onChanged={reloadDueLetters}
            onCountChange={setCount}
            emptyTitle="Không có thư nào ở đây"
            emptyText="Thư bạn xóa sẽ nằm trong giỏ 30 ngày. Thư chưa tới ngày mở vẫn không xem được nội dung."
            purgeText="Thư và phản hồi đi kèm sẽ mất hẳn, không khôi phục được. Nếu thư chưa mở, bạn sẽ không bao giờ đọc được nội dung bên trong."
            getRestoredText={describeRestoredLetter}
            renderDetails={(letter) => (
              <span className="block">
                Viết {formatFullDay(toDay(new Date(letter.created_at)))}, mở {formatFullDay(letter.open_date)}
              </span>
            )}
          />
        )}
      </div>
    </main>
  )
}
