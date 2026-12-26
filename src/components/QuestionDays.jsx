// Hàng 4 ngày gần nhất ở trang câu hỏi, bấm để chọn ngày.
// Đã trả lời: cây lá. Trả lời bù được: vòng nét đứt. Hôm nay chưa trả lời: mầm cây.
import { formatWeekday, formatWeekdayName } from '../lib/dates.js'
import { Leaf, Sprout } from './Flower.jsx'

// Ngày đang chọn có nền vàng nên hình vẽ dùng màu tối.
function DayPicture({ status, isSelected }) {
  const stem = isSelected ? 'var(--paint-stem)' : 'var(--stem)'
  return (
    <svg viewBox="-30 -30 60 60" aria-hidden="true" className="size-9 shrink-0 lg:size-10">
      {status === 'Đã trả lời' && (
        <g transform="translate(0 28) scale(.78)">
          <Leaf stem={stem} color={isSelected ? 'var(--paint-stem)' : 'var(--answer-leaf)'} />
        </g>
      )}
      {status === 'Trả lời bù' && (
        <circle r="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="5 5" />
      )}
      {status === 'Chưa trả lời' && (
        <g transform="translate(0 22)">
          <Sprout color={stem} />
        </g>
      )}
    </svg>
  )
}

export default function QuestionDays({ days, today, selected, answers, onChoose }) {
  function getStatus(day) {
    if (answers[day] !== undefined) return 'Đã trả lời'
    return day === today ? 'Chưa trả lời' : 'Trả lời bù'
  }

  return (
    <div role="group" aria-label="Chọn ngày" className="flex gap-2 md:gap-3">
      {days.map((day) => {
        const status = getStatus(day)
        const isFirstMakeup = status === 'Trả lời bù' && days.find((d) => getStatus(d) === 'Trả lời bù') === day
        return (
        <button
          key={day}
          type="button"
          data-guide={isFirstMakeup ? 'q-makeup' : undefined}
          aria-pressed={day === selected}
          onClick={() => onChoose(day)}
          className={`flex min-h-18 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] px-1 py-2 text-xs whitespace-nowrap lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:py-0 lg:text-left lg:text-[13px] ${
            day === selected ? 'bg-brand text-on-brand' : 'press-soft bg-card'
          }`}
        >
          <DayPicture status={status} isSelected={day === selected} />
          <span>
            <strong className="block text-xs font-bold md:text-[15px]">
              {day === today ? (
                'Hôm nay'
              ) : (
                <>
                  <span className="md:hidden">{formatWeekday(day)}</span>
                  <span className="hidden md:inline">{formatWeekdayName(day)}</span>
                </>
              )}
              , {Number(day.slice(8))}
            </strong>
            {status}
          </span>
        </button>
        )
      })}
    </div>
  )
}
