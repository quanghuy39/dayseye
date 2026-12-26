// Thanh mốc chuỗi dạng viên thuốc đặt ở trang chủ, cùng hàng nút "Trả lời".
// Không bao giờ ghi tên nhân vật sắp mở khóa ở bất kỳ chữ hay thuộc tính nào. Xem mục 2.14.
import { CHARACTERS } from '../lib/characters.js'

export default function MilestoneBar({ streak = 0, unlockedKinds, onOpen }) {
  const unlocked = new Set(unlockedKinds)
  const next = CHARACTERS.find((item) => !unlocked.has(item.kind))
  if (!next) return null // đã mở đủ 5 nhân vật thì ẩn thanh mốc

  const remaining = Math.max(0, next.days - streak)
  const shownStreak = Math.min(streak, next.days)
  const percent = Math.max(4, Math.min(100, Math.round((shownStreak / next.days) * 100)))

  return (
    <button
      type="button"
      onClick={onOpen}
      className="press-soft flex min-h-11.5 items-center gap-2.5 rounded-full bg-card px-3 py-1.5 text-left text-[13px] font-semibold text-ink shadow-[0_1px_2px_rgb(0_0_0/0.06)] md:px-3.5"
    >
      <span
        className="flex size-7.5 shrink-0 items-center justify-center rounded-full border-[1.8px] border-dashed border-brand bg-(--answer-field) text-[14px] font-bold text-ink"
        aria-hidden="true"
      >
        ?
      </span>
      <span className="flex min-w-0 flex-col gap-1 pr-1">
        <span className="hidden leading-tight md:inline">
          {remaining > 0 ? `Còn ${remaining} ngày nữa có khách bí ẩn ghé vườn` : 'Có khách bí ẩn sắp ghé vườn'}
        </span>
        <span className="leading-tight md:hidden">
          Khách bí ẩn: {shownStreak}/{next.days}
        </span>
        <span className="h-1.5 w-32 overflow-hidden rounded-full bg-line md:w-44" aria-hidden="true">
          <span className="block h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
        </span>
      </span>
    </button>
  )
}
