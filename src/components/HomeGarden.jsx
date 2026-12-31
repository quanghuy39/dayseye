// Khu vườn tháng này ở trang chủ: mỗi ngày một cây đứng trên đồi. Đồi vẽ ở GardenScene.jsx, cùng cỡ với khung này.
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { getDayLabel } from '../lib/garden.js'
import { pickPhoneHomeAnimals } from '../lib/gardenInventory.js'
import { placeDays } from '../lib/gardenLayout.js'
import { useGuide } from '../lib/GuideContext.jsx'
import { getSpots } from '../lib/guests.js'
import { LinkButton } from './Button.jsx'
import DayCluster from './DayCluster.jsx'
import { WateringCan } from './DayPlant.jsx'
import GardenGuests, { Fireflies } from './GardenGuests.jsx'
import GardenLoader from './GardenLoader.jsx'
import { GardenGroundProps, getGroundProps } from './GardenProps.jsx'
import LoadError from './LoadError.jsx'

// onDayClick(event, item) do useDayTouch.js tạo ra.
// shownAnimals: danh sách con vật đang hiện ({ instanceId, kind, isShown, usesRare }).
export default function HomeGarden({
  days,
  today,
  error,
  onRetry,
  onDayClick,
  shownAnimals = [],
  shownCharacters = [],
  isNight,
  newGuests = [],
  highlightedGuests = [],
  onDismissHighlight,
  pingTick = 0,
  active = true,
}) {
  const outer = useRef(null)
  const inner = useRef(null) // phần không bị sidebar che
  const [box, setBox] = useState(null)
  const guide = useGuide()
  const freezeCluster = guide?.guideState?.active?.target === 'flower-cluster'
  const firstClusterDay = useMemo(
    () => (days ? days.find((d) => (d.flowers?.length ?? 0) >= 2)?.day ?? null : null),
    [days],
  )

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
  const props = useMemo(
    () => (days && places.length > 0 ? getGroundProps(days, places, box.isPhone) : []),
    [days, places, box],
  )
  // Tránh đặt chim đậu trùng lên khe đã có phụ kiện cây cỏ.
  const spots = useMemo(() => {
    if (places.length === 0) return []
    const allSpots = getSpots(days, places)
    const propKeys = new Set(props.map((item) => item.spotKey))
    const filtered = allSpots.filter((spot) => spot.type !== 'ground' || !propKeys.has(spot.key))
    return filtered.some((spot) => spot.type === 'ground') ? filtered : allSpots
  }, [days, places, props])
  const guests = useMemo(() => {
    if (!box) return []
    const source = shownAnimals.length > 0 ? shownAnimals : shownCharacters.map((row) => ({ instanceId: `char:${row.id ?? row.kind}`, kind: row.kind, isShown: row.is_shown !== false, createdAt: row.unlocked_at ?? '', usesRare: Boolean(row.uses_rare && row.rare_unlocked_at) }))
    return box.isPhone ? pickPhoneHomeAnimals(source, today) : source
  }, [shownAnimals, shownCharacters, box, today])
  const hasGuests = guests.length > 0 && spots.length > 0

  return (
    <section ref={outer} data-pan="days" aria-label="Khu vườn tháng này" className="relative h-(--garden-height) shrink-0">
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
              <GardenLoader variant="card" compact message="Đang tải khu vườn…" className="max-w-sm" />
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
      {props.length > 0 && <GardenGroundProps items={props} width={box.width} height={box.height} />}
      {places.map((place, index) => (
        <GardenDay
          key={days[index].day}
          item={days[index]}
          isToday={days[index].day === today}
          isFirstCluster={days[index].day === firstClusterDay}
          freezeSway={freezeCluster && days[index].day === firstClusterDay}
          place={place}
          onClick={onDayClick}
        />
      ))}
      {hasGuests && (
        <GardenGuests
          animals={guests}
          spots={spots}
          isNight={isNight}
          isPhone={box.isPhone}
          newGuests={newGuests}
          highlightedGuests={highlightedGuests}
          onDismissHighlight={onDismissHighlight}
          pingTick={pingTick}
          active={active}
        />
      )}
    </section>
  )
}

function GardenDay({ item, isToday, isFirstCluster, freezeSway, place, onClick }) {
  const { day, state } = item
  const { x, y, scale, space, tone, isFront } = place

  const props = {
    'data-day': day, // guestFlight.js dựa vào đây để biết hoa nào đang bị kéo
    'data-flower-tap': state === 'flower' ? '1' : undefined,
    'data-guide': isToday && state === 'sprout' ? 'today-sprout' : state === 'empty' && item.canWater ? 'water-can' : isFirstCluster ? 'flower-cluster' : undefined,
    // Khung vẽ cao 103 (từ -97 đến 6), gốc cây ở 0, nên mép trên cách gốc cây 97.
    style: { left: x, top: y - 97 * scale, width: Math.min(space, 72) },
    className: `day-button garden-row-${tone} absolute flex -translate-x-1/2 flex-col items-center rounded-2xl`,
  }
  const content = (
    <>
      {/* overflow-visible: cánh hoa rơi và lúc cây lắc không bị cắt ở mép khung. */}
      <svg viewBox="-33 -97 66 103" style={{ height: 103 * scale }} className="overflow-visible" aria-hidden="true">
        {state === 'empty' && <ellipse rx="18" ry="5" fill="var(--garden-soil)" />}
        {state === 'empty' && item.canWater && (
          <WateringCan transform="translate(-4 -4) scale(0.68)" />
        )}
        {state === 'future' && (
          <ellipse rx="18" ry="5" fill="none" stroke="var(--garden-text)" strokeWidth="1.6" strokeDasharray="4 3.4" />
        )}
        {/* Độ trễ khác nhau để các cây không đung đưa cùng nhịp. Tạm đứng yên khi chỉ dẫn đang chiếu. */}
        <g className={isFront && !freezeSway ? 'sway' : ''} style={{ animationDelay: `${Number(day.slice(8)) * -0.9}s` }}>
          <DayCluster {...item} stem="var(--garden-stem)" leaf="var(--garden-leaf)" sprout="var(--garden-leaf)" />
        </g>
      </svg>
      <span
        className={`garden-number text-[11px] leading-[1.45] md:text-[13px] ${isFront ? 'md:text-[15px]' : ''} ${
          isToday ? 'garden-today px-2 font-extrabold' : 'px-1.5 font-semibold'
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
