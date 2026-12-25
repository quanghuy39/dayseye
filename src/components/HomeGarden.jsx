// Khu vườn tháng này ở trang chủ: mỗi ngày một cây đứng trên đồi. Đồi vẽ ở GardenScene.jsx, cùng cỡ với khung này.
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { getDayLabel } from '../lib/garden.js'
import { placeDays } from '../lib/gardenLayout.js'
import { getGuests, getSpots } from '../lib/guests.js'
import { LinkButton } from './Button.jsx'
import DayPlant from './DayPlant.jsx'
import GardenGuests, { Fireflies } from './GardenGuests.jsx'
import LoadError from './LoadError.jsx'

// onDayClick(event, item) do useDayTouch.js tạo ra. longest là chuỗi dài nhất, quyết định có những khách nào.
export default function HomeGarden({ days, error, onRetry, onDayClick, longest = 0, isNight, newGuest }) {
  const outer = useRef(null)
  const inner = useRef(null) // phần không bị sidebar che
  const [box, setBox] = useState(null)

  // Đo khung mỗi khi cỡ màn hình đổi, vì độ cao của đồi tại một chỗ phụ thuộc chiều rộng.
  useLayoutEffect(() => {
    function measure() {
      const left = inner.current.offsetLeft
      setBox({
        isPhone: !window.matchMedia('(min-width: 768px)').matches,
        width: outer.current.clientWidth,
        height: outer.current.clientHeight,
        left,
        right: left + inner.current.clientWidth,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(outer.current)
    observer.observe(inner.current)
    return () => observer.disconnect()
  }, [])

  // useMemo: trang chủ vẽ lại mỗi phút, chỗ đậu chỉ tính lại khi dữ liệu hoặc cỡ màn hình đổi.
  const places = useMemo(() => (days && box ? placeDays(days.length, box) : []), [days, box])
  const spots = useMemo(() => (places.length > 0 ? getSpots(days, places) : []), [days, places])
  const guests = useMemo(() => getGuests(longest), [longest])
  const hasGuests = guests.length > 0 && spots.length > 0

  return (
    <section ref={outer} aria-label="Khu vườn tháng này" className="relative h-(--garden-height) shrink-0">
      <div
        ref={inner}
        className="absolute inset-x-7 inset-y-0 md:right-10 md:left-[calc(300px+var(--safe-left))]"
      >
        {!days && (
          <div className="flex h-full items-center justify-center pb-20 md:pb-0">
            {error ? (
              <div className="rounded-3xl bg-card p-5">
                <h2 className="mb-1 font-semibold">Chưa tải được khu vườn</h2>
                <LoadError message={error} onRetry={onRetry} compact />
              </div>
            ) : (
              <p className="rounded-full bg-card px-5 py-2.5">Đang tải khu vườn…</p>
            )}
          </div>
        )}
      </div>

      {/* Các ngày không nhận phím Tab, để khỏi bấm Tab 31 lần. Dùng bàn phím thì sang Lịch viết bằng nút này,
          nút chỉ hiện ra khi Tab tới. */}
      <LinkButton
        to="/lich"
        className="pointer-events-none absolute top-3 left-5 z-10 opacity-0 focus:pointer-events-auto focus:opacity-100 md:left-[calc(276px+var(--safe-left))]"
      >
        Mở Lịch viết
      </LinkButton>

      {hasGuests && isNight && <Fireflies isPhone={box.isPhone} />}
      {places.map((place, index) => (
        <GardenDay key={days[index].day} item={days[index]} place={place} onClick={onDayClick} />
      ))}
      {hasGuests && (
        <GardenGuests kinds={guests} spots={spots} isNight={isNight} isPhone={box.isPhone} newGuest={newGuest} />
      )}
    </section>
  )
}

function GardenDay({ item, place, onClick }) {
  const { day, state } = item
  const { x, y, scale, space, tone, isFront } = place

  const props = {
    'data-day': day, // guestFlight.js dựa vào đây để biết hoa nào đang bị kéo
    // Khung vẽ cao 103 (từ -97 đến 6), gốc cây ở 0, nên mép trên cách gốc cây 97.
    style: { left: x, top: y - 97 * scale, width: Math.min(space, 72) },
    className: `day-button garden-row-${tone} absolute flex -translate-x-1/2 flex-col items-center rounded-2xl`,
  }
  const content = (
    <>
      {/* overflow-visible: cánh hoa rơi và lúc cây lắc không bị cắt ở mép khung. */}
      <svg viewBox="-33 -97 66 103" style={{ height: 103 * scale }} className="overflow-visible" aria-hidden="true">
        {state === 'empty' && <ellipse rx="18" ry="5" fill="var(--garden-soil)" />}
        {state === 'future' && (
          <ellipse rx="18" ry="5" fill="none" stroke="var(--garden-text)" strokeWidth="1.6" strokeDasharray="4 3.4" />
        )}
        {/* Độ trễ khác nhau để các cây không đung đưa cùng nhịp. */}
        <g className={isFront ? 'sway' : ''} style={{ animationDelay: `${Number(day.slice(8)) * -0.9}s` }}>
          <DayPlant {...item} stem="var(--garden-stem)" leaf="var(--garden-leaf)" sprout="var(--garden-leaf)" />
        </g>
      </svg>
      <span
        className={`garden-number px-1.5 text-[11px] leading-[1.45] md:text-[13px] ${isFront ? 'md:text-[15px]' : ''} ${
          state === 'sprout' ? 'font-extrabold underline underline-offset-2' : 'font-semibold'
        }`}
      >
        {Number(day.slice(8))}
      </span>
    </>
  )

  if (state === 'future') return <div {...props}>{content}</div>
  if (state === 'sprout') {
    return (
      <Link
        to="/nhat-ky/viet"
        tabIndex={-1}
        aria-label={getDayLabel(item)}
        onClick={(event) => onClick(event, item)}
        {...props}
      >
        {content}
      </Link>
    )
  }
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={getDayLabel(item)}
      onClick={(event) => onClick(event, item)}
      {...props}
    >
      {content}
    </button>
  )
}
