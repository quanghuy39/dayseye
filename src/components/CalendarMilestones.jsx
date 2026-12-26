// Phần "Khách của khu vườn" đặt trong thẻ số ngày đã viết ở Lịch viết.
// Hiện 5 vòng tròn theo mốc 3, 7, 14, 30, 60. Con chưa mở chỉ hiện "?" và không lộ tên thật.
import { CHARACTERS } from '../lib/characters.js'
import Guest from './Guest.jsx'
import LoadError from './LoadError.jsx'

const VIEW_BOXES = {
  butterfly: '-28 -45 56 50',
  bee: '-28 -45 56 50',
  snail: '-24 -32 52 38',
  bird: '-34 -48 66 52',
  rabbit: '-30 -66 60 70',
}

export default function CalendarMilestones({ characters, status, error, onRetry, streak = 0, onOpen }) {
  if (status === 'error') {
    return (
      <div className="mt-3 border-t border-line pt-3">
        <p className="text-sm font-semibold">Khách của khu vườn</p>
        <LoadError message={error || 'Chưa tải được nhân vật.'} onRetry={onRetry} compact />
      </div>
    )
  }

  const byKind = new Map((characters ?? []).map((row) => [row.kind, row]))
  const unlocked = new Set(byKind.keys())
  const next = CHARACTERS.find((item) => !unlocked.has(item.kind))
  const remaining = next ? Math.max(0, next.days - streak) : 0

  return (
    <div className="mt-3 border-t border-line pt-3">
      <button
        type="button"
        onClick={onOpen}
        className="press-soft block w-full rounded-2xl p-1 text-left"
      >
        <span className="block text-[13px] font-semibold">Khách của khu vườn</span>
        <ul className="mt-2 grid grid-cols-5 gap-1.5 text-center">
          {CHARACTERS.map((item) => {
            const isUnlocked = status === 'ready' && unlocked.has(item.kind)
            return (
              <li key={item.kind} className="flex flex-col items-center gap-0.5">
                <span
                  className={`flex size-9 items-center justify-center rounded-full ${
                    isUnlocked ? 'bg-(--milestone-bg)' : 'border-[1.5px] border-dashed border-line bg-field text-xs font-bold text-ink-soft'
                  }`}
                >
                  {isUnlocked ? (
                    <svg viewBox={VIEW_BOXES[item.kind]} className="size-7 overflow-visible" aria-hidden="true">
                      <Guest
                        kind={item.kind}
                        rare={Boolean(byKind.get(item.kind)?.uses_rare && byKind.get(item.kind)?.rare_unlocked_at)}
                      />
                    </svg>
                  ) : (
                    <span aria-hidden="true">?</span>
                  )}
                </span>
                <span className="text-[11px] text-ink-soft">{item.days}</span>
                <span className="sr-only">{isUnlocked ? item.label : 'Chưa mở khóa'}</span>
              </li>
            )
          })}
        </ul>
        {status === 'ready' && next && (
          <span className="mt-1.5 block text-[12px] text-ink-soft">
            {remaining > 0
              ? `Viết thêm ${remaining} ngày liên tiếp nữa, một vị khách bí ẩn sẽ ghé vườn.`
              : 'Có một vị khách bí ẩn sắp ghé vườn.'}
          </span>
        )}
      </button>
    </div>
  )
}
