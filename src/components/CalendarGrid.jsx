// Lưới một tháng ở trang Lịch viết, bắt đầu từ thứ Hai.
import { Link } from 'react-router'
import { CALENDAR_COLUMNS, getFirstWeekday } from '../lib/dates.js'
import { getDayLabel } from '../lib/garden.js'
import DayCluster from './DayCluster.jsx'
import { WateringCan } from './DayPlant.jsx'

const STATE_CLASSES = {
  flower: 'press-cell bg-(--calendar-plot)',
  bud: 'press-cell bg-(--calendar-plot)',
  leaf: 'press-cell bg-(--calendar-plot)',
  saved: 'press-cell bg-(--calendar-plot)',
  empty: 'press-cell bg-(--calendar-soil)',
  sprout: 'press-main bg-brand text-on-brand',
  future: 'border-[1.5px] border-dashed border-(--calendar-dash)',
}

function DayCell({ item, onClick }) {
  const { day, state } = item
  const isWritten = Boolean(item.answer) || item.entries.length > 0
  const isSaved = state === 'saved'
  const isCluster = (item.flowers?.length ?? 0) >= 2
  const className = `day-button relative block h-19 overflow-hidden rounded-xl md:h-25.5 md:rounded-[18px] lg:h-[clamp(102px,(100dvh-260px)/5,160px)] ${STATE_CLASSES[state]}`
  const content = (
    <>
      {/* Lớp đất ở đáy ô. */}
      {(isWritten || isSaved || state === 'empty') && (
        <span className="absolute inset-x-0 bottom-0 h-[16%] rounded-t-[50%_30%] bg-on-brand/18" />
      )}
      <svg viewBox={isCluster ? '-46 -110 92 120' : '-40 -114 80 124'} className="absolute inset-x-0 top-4 bottom-0 size-full h-[calc(100%-16px)] md:inset-0 md:h-full" aria-hidden="true">
        {state === 'empty' && item.canWater ? (
          <WateringCan transform="translate(-4 -18) scale(0.76)" />
        ) : (
          <DayCluster {...item} stem={state === 'sprout' ? 'var(--plant-stem)' : 'var(--calendar-stem)'} />
        )}
      </svg>
      {/* Ô có cây hoặc chậu đã cứu: số nằm trên nền sẫm hơn cho dễ đọc. */}
      <span
        className={`absolute top-1 left-1 rounded-full px-1 text-[11px] leading-4 font-bold md:top-1.5 md:left-1.5 md:px-1.5 md:text-sm md:leading-5 ${
          isWritten || isSaved ? 'bg-(--calendar-back)' : ''
        }`}
      >
        {Number(day.slice(8))}
      </span>
      {isWritten && (
        <svg viewBox="0 0 24 24" className="absolute top-1.5 right-1 size-3.5 md:top-2 md:right-2 md:size-4.5" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </>
  )

  if (state === 'future') return <div className={className}>{content}</div>
  if (state === 'sprout') {
    return (
      <Link
        to="/nhat-ky/viet"
        aria-label={getDayLabel(item)}
        onClick={(event) => onClick(event, item)}
        className={className}
      >
        {content}
      </Link>
    )
  }
  return (
    <button
      type="button"
      data-flower-tap={state === 'flower' ? '1' : undefined}
      aria-label={getDayLabel(item)}
      onClick={(event) => onClick(event, item)}
      className={`w-full ${className}`}
    >
      {content}
    </button>
  )
}

// days là null khi đang tải hoặc bị lỗi, lúc đó hiện children thay cho các ngày.
// onDayClick(event, item) do useDayTouch.js tạo ra.
export default function CalendarGrid({ month, days, onDayClick, children }) {
  return (
    <>
      <div className="mb-2 grid grid-cols-7 gap-1.25 text-center text-[13px] font-medium md:gap-2" aria-hidden="true">
        {CALENDAR_COLUMNS.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      {days ? (
        <ul className="grid grid-cols-7 gap-1.25 md:gap-2">
          {days.map((item, index) => (
            // Ngày 1 đứng đúng cột của nó, các ngày sau tự xếp tiếp.
            <li key={item.day} style={index === 0 ? { gridColumnStart: getFirstWeekday(month) + 1 } : undefined}>
              <DayCell item={item} onClick={onDayClick} />
            </li>
          ))}
        </ul>
      ) : (
        // Cao bằng 5 hàng để trang không nhảy khi tải xong.
        <div className="flex h-87.5 items-center justify-center md:h-135.5">{children}</div>
      )}
    </>
  )
}
