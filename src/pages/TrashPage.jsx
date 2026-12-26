// Trang "Đã xóa gần đây", có hai phần Nhật ký và Thư. Phần đang mở nằm trên địa chỉ: /da-xoa và /da-xoa?phan=thu
import { useSearchParams } from 'react-router'
import SimplePage from '../components/SimplePage.jsx'
import TrashList from '../components/TrashList.jsx'
import { formatFullDay, formatLongDate, fromDay, toDay } from '../lib/dates.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { getTrash, purgeEntry, restoreEntry } from '../lib/entries.js'
import { getTrashedLetters, purgeLetter, restoreLetter } from '../lib/letters.js'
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

  function describeRestoredLetter(letter) {
    if (letter.opened_at) return ''
    if (letter.open_date <= today) return ' Thư đã đến ngày mở.'
    return ` Thư vẫn niêm phong đến ngày ${formatFullDay(letter.open_date)}.`
  }

  return (
    <SimplePage title="Đã xóa gần đây" message="Bài và thư đã xóa được giữ 30 ngày, sau đó mất hẳn.">
      <div role="group" aria-label="Chọn phần" className="mt-4 inline-flex gap-1 rounded-full bg-card p-1">
        {PARTS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={part === value}
            onClick={() => setParams(value === 'thu' ? { phan: 'thu' } : {}, { replace: true })}
            className={`h-11 rounded-full px-6 ${part === value ? 'bg-brand font-bold text-on-brand' : 'press-soft font-medium'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {part === 'nhat-ky' && (
        <TrashList
          key="nhat-ky"
          now={now}
          load={getTrash}
          restore={restoreEntry}
          purge={purgeEntry}
          onChanged={refreshMemories}
          emptyText="Không có bài nào."
          purgeText="Bài và các bản cũ của bài sẽ mất hẳn, không khôi phục được."
          getRestoredText={(entry) => (entry.status === 'draft' ? ' Bài nằm trong danh sách bản nháp.' : '')}
          renderDetails={(entry) => (
            <>
              <span className="block truncate text-sm text-ink-soft">{entry.content_text}</span>
              <span className="block text-[13px] text-ink-soft">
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
          now={now}
          load={getTrashedLetters}
          restore={restoreLetter}
          purge={purgeLetter}
          onChanged={reloadDueLetters}
          emptyText="Không có thư nào."
          purgeText="Thư và phản hồi đi kèm sẽ mất hẳn, không khôi phục được. Nếu thư chưa mở, bạn sẽ không bao giờ đọc được nội dung bên trong."
          getRestoredText={describeRestoredLetter}
          renderDetails={(letter) => (
            <span className="block text-[13px] text-ink-soft">
              Viết {formatFullDay(toDay(new Date(letter.created_at)))}, mở {formatFullDay(letter.open_date)}
            </span>
          )}
        />
      )}
    </SimplePage>
  )
}
