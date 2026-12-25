// Lịch chọn ngày tự vẽ, dùng cho ngày của bài và ngày mở thư. Chọn một ngày thì gọi onPick, nơi dùng tự đóng hộp.
// Phím mũi tên đổi ngày, Enter chọn, Esc đóng.
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  addDays, addMonths, CALENDAR_COLUMNS, clampDay, formatDayMonth, formatMonth, getFirstWeekday, listDays, toDay,
} from '../lib/dates.js'
import Button, { IconButton } from './Button.jsx'
import Dialog, { DialogButtons } from './Dialog.jsx'
import Icon from './Icon.jsx'

const ARROW_STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

// day là ngày đang chọn, có thể trống. range là { min, max }, ngày ngoài khoảng này bị khóa.
// markedDays là các ngày có chấm. hasToday: có nút "Hôm nay". children là dòng chú thích dưới lịch.
export default function DateDialog({ title, day, today, range, markedDays = [], hasToday, onPick, onClose, children }) {
  const gridRef = useRef(null)
  // Ngày mà phím mũi tên đang đứng, tháng của ngày này là tháng đang xem.
  // Luôn đưa về trong khoảng cho phép, vì qua 00:00 thì khoảng này đổi.
  const [wantedDay, setWantedDay] = useState(day ?? range.min)
  const currentDay = clampDay(wantedDay, range)
  const month = currentDay.slice(0, 7)
  const marked = new Set(markedDays)

  const focusDay = () => gridRef.current.querySelector('[tabindex="0"]').focus()

  // Lúc mở hộp thì con trỏ vào ngày đang chọn. Qua 00:00 mà ngày đang đứng bị khóa thì con trỏ sang ngày kế bên.
  useEffect(focusDay, [])
  useEffect(() => {
    const active = document.activeElement
    if (active === document.body || active.disabled) focusDay()
  }, [currentDay])

  // flushSync: vẽ xong tháng mới rồi mới đặt được con trỏ vào ngày của tháng đó.
  function handleArrow(event) {
    const step = ARROW_STEPS[event.key]
    if (!step) return
    event.preventDefault() // không cho trang cuộn
    const nextDay = addDays(currentDay, step)
    if (nextDay !== clampDay(nextDay, range)) return
    flushSync(() => setWantedDay(nextDay))
    focusDay()
  }

  function changeMonth(event, count) {
    const button = event.currentTarget
    flushSync(() => setWantedDay(clampDay(addMonths(currentDay, count), range)))
    if (button.disabled) focusDay() // hết khoảng cho phép, nút vừa bị khóa
  }

  function renderMonthButton(count, icon, label) {
    const target = addMonths(`${month}-01`, count).slice(0, 7)
    const isAllowed = target >= range.min.slice(0, 7) && target <= range.max.slice(0, 7)
    return (
      <IconButton
        label={label}
        disabled={!isAllowed}
        onClick={(event) => changeMonth(event, count)}
        className="press-strong size-11 disabled:opacity-30"
      >
        <Icon name={icon} />
      </IconButton>
    )
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <div className="-mx-3 flex items-center justify-between md:mx-0">
        <div className="flex">
          {renderMonthButton(-12, 'previousYear', 'Năm trước')}
          {renderMonthButton(-1, 'back', 'Tháng trước')}
        </div>
        <p aria-live="polite" className="text-center text-[17px] font-bold">
          {formatMonth(month)}
        </p>
        <div className="flex">
          {renderMonthButton(1, 'next', 'Tháng sau')}
          {renderMonthButton(12, 'nextYear', 'Năm sau')}
        </div>
      </div>

      <div className="-mx-3 md:mx-0">
        <div className="grid grid-cols-7 pb-1 text-center text-[13px] text-ink-soft" aria-hidden="true">
          {CALENDAR_COLUMNS.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
        {/* Luôn cao bằng 6 hàng, để đổi tháng thì hộp không nhảy và nút không chạy khỏi con chuột. */}
        <div
          ref={gridRef}
          role="group"
          aria-label={formatMonth(month)}
          onKeyDown={handleArrow}
          className="grid min-h-[291px] grid-cols-7 content-start gap-[3px]"
        >
          {listDays(month).map((item, index) => {
            const isMarked = marked.has(item)
            const isToday = item === today
            const isSelected = item === day
            return (
              <button
                key={item}
                type="button"
                aria-label={`${formatDayMonth(item)}${isMarked ? ', đã viết' : ''}${isToday ? ', hôm nay' : ''}`}
                aria-pressed={isSelected}
                tabIndex={item === currentDay ? 0 : -1}
                disabled={item !== clampDay(item, range)}
                onClick={() => onPick(item)}
                style={index === 0 ? { gridColumnStart: getFirstWeekday(month) + 1 } : undefined}
                className={`relative h-11.5 rounded-2xl font-semibold disabled:font-normal disabled:text-ink-soft disabled:opacity-45 ${
                  isSelected ? 'press-main bg-brand text-on-brand' : 'press-soft press-strong'
                } ${isToday ? 'inset-ring-[1.5px] inset-ring-ink-soft' : ''}`}
              >
                {Number(item.slice(8))}
                {isMarked && (
                  <span
                    className={`absolute bottom-1.25 left-1/2 size-1.5 -translate-x-1/2 rounded-full ${
                      isSelected ? 'bg-(--written-dot-selected)' : 'bg-(--written-dot)'
                    }`}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <p className="flex items-center gap-2 text-[13px] text-ink-soft">{children}</p>
      <DialogButtons>
        {/* Lấy giờ ngay lúc bấm, phòng khi vừa qua 00:00 mà trang chưa kịp cập nhật. */}
        {hasToday && <Button onClick={() => onPick(toDay(new Date()))}>Hôm nay</Button>}
        <Button onClick={onClose}>Đóng</Button>
      </DialogButtons>
    </Dialog>
  )
}
