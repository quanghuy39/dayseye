// Cảnh thứ hai của trang chủ: "Khu vườn của bạn" (/?xem=vuon), lớn dần theo tổng số ngày đã viết.
// Xem mục 2.15 của bản thiết kế.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getBigGardenLayout, getBigGardenProgress, getBigGardenWorldWidth } from '../lib/bigGarden.js'
import BigGardenArt from './BigGardenArt.jsx'
import Button from './Button.jsx'
import LoadError from './LoadError.jsx'
import SeedIcon from './SeedIcon.jsx'

export default function BigGarden({
  stats,
  error,
  onRetry,
  isNight,
  shownAnimals,
  shownCharacters,
  sceneryKinds = [],
  sceneryRows = [],
  onSaveSpot,
  onOpenCharacters,
  headerSpace,
  seeds,
  active = true,
  onLayout,
}) {
  const outer = useRef(null)
  const navigate = useNavigate()
  const [size, setSize] = useState(null)

  useLayoutEffect(() => {
    function measure() {
      if (!outer.current) return
      const viewportWidth = outer.current.clientWidth
      const height = outer.current.clientHeight
      const hasSidebar = window.matchMedia('(min-width: 768px)').matches
      const sidebarWidth = hasSidebar ? 256 : 0
      const bottomInset = hasSidebar ? 0 : 148
      const width = getBigGardenWorldWidth(viewportWidth, height, bottomInset)
      setSize((old) =>
        old && old.width === width && old.viewportWidth === viewportWidth && old.height === height && old.sidebarWidth === sidebarWidth && old.bottomInset === bottomInset
          ? old
          : { width, viewportWidth, height, sidebarWidth, bottomInset },
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(outer.current)
    return () => observer.disconnect()
  }, [])

  const totalDays = stats ? stats.writtenDays.length : null
  const progress = useMemo(() => (totalDays !== null ? getBigGardenProgress(totalDays) : null), [totalDays])
  const layout = useMemo(
    () =>
      size && totalDays !== null
        ? getBigGardenLayout({
            width: size.width,
            height: size.height,
            sidebarWidth: size.sidebarWidth,
            bottomInset: size.bottomInset,
            viewportWidth: size.viewportWidth,
            totalDays,
          })
        : null,
    [size, totalDays],
  )
  useEffect(() => {
    onLayout?.(layout)
  }, [layout, onLayout])
  const activeAnimals = shownAnimals ?? (shownCharacters ?? []).map((row) => ({ instanceId: `char:${row.id ?? row.kind}`, kind: row.kind, usesRare: Boolean(row.uses_rare && row.rare_unlocked_at) }))
  const animalsKey = activeAnimals.map((a) => `${a.instanceId}:${a.kind}:${a.usesRare ? 1 : 0}`).join(',')

  return (
    <main ref={outer} className="relative isolate flex h-dvh flex-col overflow-hidden">
      {layout && (
        <BigGardenArt
          layout={layout}
          viewportWidth={size.viewportWidth}
          isNight={isNight}
          animals={activeAnimals}
          animalsKey={animalsKey}
          sceneryKinds={sceneryKinds}
          sceneryRows={sceneryRows}
          onSaveSpot={onSaveSpot}
          onEnterGreenhouse={() => navigate('/nha-kinh')}
          onEnterPond={() => navigate('/ao-sen')}
          onOpenLetters={() => navigate('/thu')}
          active={active}
        />
      )}

      <div data-pan="ui" className="pointer-events-none relative z-10 px-5 pt-[calc(14px+env(safe-area-inset-top))] md:pt-6 md:pr-7 md:pl-[calc(276px+var(--safe-left))]">
        <header className="flex items-start gap-2.5">
          <div className="pointer-events-none min-w-0 flex-1">
            <h1 className="text-[22px] leading-[1.2] font-bold text-(--home-greeting) md:text-[34px]">
              Khu vườn của bạn
            </h1>
            {stats ? (
              <p className="mt-0.5 text-[12px] md:text-[15px]">
                {totalDays} ngày đã viết. Mọi thứ ở đây lớn lên cùng bạn.
              </p>
            ) : error ? null : (
              <p className="mt-0.5 text-[12px] text-ink-soft md:text-[15px]">Đang tải khu vườn…</p>
            )}
          </div>
          {headerSpace}
        </header>

        {!stats && error && (
          <div className="pointer-events-auto mt-4 max-w-md rounded-3xl bg-card p-5">
            <h2 className="mb-1 font-semibold">Chưa tải được khu vườn</h2>
            <LoadError message={error} onRetry={onRetry} compact />
          </div>
        )}

        {stats && progress && (
          <div className="pointer-events-none mt-2.5 flex flex-wrap items-center gap-2 md:mt-4 md:gap-3">
            {progress.next && (
              <div className="pointer-events-auto flex min-h-11 items-center gap-2.5 rounded-full bg-card px-4 py-1.5 text-[13px] font-semibold text-ink shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
                <span className="flex flex-col gap-1">
                  <span>
                    Còn {progress.remaining} ngày viết nữa sẽ có {progress.next.label}
                  </span>
                  <span className="h-1.5 w-40 overflow-hidden rounded-full bg-line md:w-48" aria-hidden="true">
                    <span className="block h-full rounded-full bg-brand" style={{ width: `${progress.percent}%` }} />
                  </span>
                </span>
              </div>
            )}
            <Button data-guide="mine-btn" onClick={onOpenCharacters} className="pointer-events-auto min-h-11 bg-card px-4 text-[13px]">
              Khu vườn của tôi
            </Button>
            {/* Nút mở Cửa hàng kèm số hạt giống. Chưa tải được thì hiện "–". */}
            <Link
              to="/cua-hang"
              data-guide="shop-btn"
              aria-label={seeds === null ? 'Cửa hàng, chưa tải được số hạt giống' : `Cửa hàng, ${seeds} hạt giống`}
              className="pointer-events-auto press-soft inline-flex min-h-11 items-center gap-1.5 rounded-full bg-card px-4 text-[13px] font-bold text-ink shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
            >
              <SeedIcon size={15} />
              <span>{seeds === null ? '–' : seeds}</span>
              <span className="font-semibold">Cửa hàng</span>
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
