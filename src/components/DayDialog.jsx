// Hộp của ngày, mở khi chạm vào một ngày ở khu vườn trang chủ hoặc ở Lịch viết.
// item là một ngày do getMonthDays trong garden.js tạo ra.
import { Link } from 'react-router'
import { formatDayMonth, formatShortDay, formatTime, formatWeekdayName, isOnTime, toDay } from '../lib/dates.js'
import { getWaterInfo } from '../lib/garden.js'
import Button, { LinkButton } from './Button.jsx'
import DayPlant, { WateringCan } from './DayPlant.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import Icon from './Icon.jsx'

function getMessage({ day, state, mood, entries }, today) {
  if (state === 'flower') return `Cảm xúc: ${mood.name}.`
  if (state === 'bud') return `Cảm xúc: ${mood.name}. Bài viết bù nên mọc nụ hoa.`
  if (entries.length > 0) return 'Chưa có bài nào chọn cảm xúc nên mọc cây lá.'
  const plant = day === today ? 'cây sẽ nở hoa' : 'cây sẽ thành nụ hoa'
  return `Chỉ trả lời câu hỏi nên mọc cây lá. Viết nhật ký và chọn cảm xúc, ${plant}.`
}

// "lúc 21:14", hoặc "bù ngày 23/12 lúc 21:14" khi làm sau ngày đó.
function getTimeText(time, day) {
  const date = new Date(time)
  return isOnTime(time, day) ? `lúc ${formatTime(date)}` : `bù ngày ${formatShortDay(toDay(date))} lúc ${formatTime(date)}`
}

function ItemLink({ to, title, detail }) {
  return (
    <li>
      <Link to={to} className="press-strong press-soft flex min-h-14 items-center gap-3 rounded-2xl bg-(--answer-field) px-4 py-2.5">
        <span className="min-w-0 flex-1">
          <strong className="line-clamp-2 font-semibold wrap-anywhere">{title}</strong>
          <span className="text-[13px]">{detail}</span>
        </span>
        <Icon name="next" size={18} />
      </Link>
    </li>
  )
}

export default function DayDialog({ item, today, stats, onClose }) {
  const { day, state, entries, answer } = item
  const year = day.slice(0, 4) === today.slice(0, 4) ? '' : `, ${day.slice(0, 4)}`
  const isEmpty = state === 'empty'
  const waterInfo = isEmpty && stats ? getWaterInfo(day, today, stats) : null
  const monthNumber = Number(day.slice(5, 7))

  return (
    <Dialog title={`${formatWeekdayName(day)}, ${formatDayMonth(day)}${year}`} onClose={onClose}>
      {isEmpty && waterInfo?.canWater ? (
        <>
          <div className="flex items-center gap-3.5 rounded-2xl bg-(--answer-field) px-4 py-3.5">
            <svg viewBox="-32 -40 82 48" className="h-14 w-20 shrink-0 overflow-visible" aria-hidden="true">
              <WateringCan transform="translate(-2 -2) scale(0.95)" />
            </svg>
            <div className="min-w-0 text-sm leading-relaxed">
              <p className="font-bold">Tưới cây để nối lại chuỗi</p>
              <p className="mt-0.5">
                Viết bài hoặc trả lời câu hỏi của ngày này trước hết ngày {formatShortDay(waterInfo.deadline)}.
                {waterInfo.connectsStreak ? ` Chuỗi của bạn sẽ thành ${waterInfo.nextStreak} ngày.` : ''}
              </p>
            </div>
          </div>
          <p className="text-sm text-ink-soft">
            Tháng {monthNumber} còn {waterInfo.remaining} lượt tưới.
          </p>
        </>
      ) : isEmpty && waterInfo?.isOutOfWaters ? (
        <p>Tháng {monthNumber} đã dùng hết 2 lượt tưới, viết bù ngày này không nối lại chuỗi.</p>
      ) : isEmpty ? (
        <p>Ngày này chưa viết gì. Viết bù thì mọc nụ hoa, nhưng không nối lại chuỗi ngày.</p>
      ) : (
        <>
          <div className="flex justify-center overflow-hidden rounded-[20px] bg-garden pt-3">
            <svg width="110" height="145" viewBox="-39 -98 78 103" className="overflow-visible" aria-hidden="true">
              <g data-play="flower">
                <g className="sway">
                  <DayPlant {...item} stem="var(--plant-stem)" />
                </g>
              </g>
            </svg>
          </div>
          <p>{getMessage(item, today)}</p>
          <ul className="flex flex-col gap-2">
            {entries.map((entry) => (
              <ItemLink
                key={entry.id}
                to={`/nhat-ky/${entry.id}`}
                title={entry.title.trim() || 'Không có tiêu đề'}
                detail={`Nhật ký, viết ${getTimeText(entry.published_at, day)}`}
              />
            ))}
            {answer && (
              <ItemLink
                to={`/cau-hoi?ngay=${day}`}
                title="Câu hỏi của ngày"
                detail={`Đã trả lời ${getTimeText(answer.answered_at, day)}`}
              />
            )}
          </ul>
        </>
      )}
      <DialogButtons>
        {isEmpty && waterInfo?.canWater ? (
          <>
            <LinkButton to={`/cau-hoi?ngay=${day}`}>Trả lời câu hỏi</LinkButton>
            <Button onClick={onClose}>Đóng</Button>
            <LinkButton to={`/nhat-ky/viet?ngay=${day}`} kind="main">
              Viết bù
            </LinkButton>
          </>
        ) : (
          <>
            <LinkButton to={`/nhat-ky/viet?ngay=${day}`}>{isEmpty ? 'Viết bù' : 'Viết thêm'}</LinkButton>
            <Button kind="main" autoFocus onClick={onClose}>
              Đóng
            </Button>
          </>
        )}
      </DialogButtons>
    </Dialog>
  )
}
