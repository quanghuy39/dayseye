// Hàng 4 ngày gần nhất ở trang câu hỏi, bấm để chọn ngày.
import { formatWeekdayName } from '../lib/dates.js'

export default function QuestionDays({ days, today, selected, answers, onChoose }) {
  function getStatus(day) {
    if (answers[day] !== undefined) return 'Đã trả lời'
    return day === today ? 'Hôm nay' : 'Trả lời bù'
  }

  return (
    <div role="group" aria-label="Chọn ngày" className="flex gap-2 md:gap-3">
      {days.map((day) => (
        <button
          key={day}
          type="button"
          aria-pressed={day === selected}
          onClick={() => onChoose(day)}
          className={`flex min-h-18 min-w-0 flex-1 flex-col items-center justify-center rounded-[20px] px-1 text-xs font-medium md:flex-row md:justify-start md:gap-3 md:px-4 md:text-left md:text-[13px] ${
            day === selected ? 'bg-brand text-on-brand' : 'press-soft bg-card'
          }`}
        >
          <span className="text-xl font-bold md:text-2xl">{Number(day.slice(8))}</span>
          <span className="whitespace-nowrap">
            <span className="hidden md:block">{formatWeekdayName(day)}</span>
            <span className="font-semibold">{getStatus(day)}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
