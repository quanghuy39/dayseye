// Hình vẽ SVG toàn cảnh Khu vườn lớn ở trang chủ (/?xem=vuon).
// Dùng khung cuộn ngang có sẵn của trình duyệt khi cảnh rộng hơn màn hình (điện thoại, iPad dọc).
// Lưu đoạn đang xem vào sessionStorage khi rời sang /ao-sen hoặc /nha-kinh rồi quay lại.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createBigGardenMotion } from '../lib/bigGardenMotion.js'
import {
  BushArt,
  GreenhouseItemArt,
  MillArt,
  PondArt,
  SpotPlaceholder,
  SwingArt,
  TreeArt,
} from './BigGardenItems.jsx'
import { Fireflies } from './GardenGuests.jsx'
import { GrassTuft, Mushroom, Pebbles, Wildflower } from './GardenProps.jsx'
import Guest from './Guest.jsx'
import SceneryArt from './SceneryArt.jsx'

const GUEST_SIZES = { butterfly: 1.05, bee: 0.78, snail: 1.0, bird: 1.05, rabbit: 0.96 }
const SCROLL_KEY = 'dayseye:big-garden-scroll'
const HINT_KEY = 'dayseye:big-garden-pan-hint'

export default function BigGardenArt({
  layout,
  viewportWidth,
  isNight,
  animals,
  animalsKey,
  kindsKey,
  sceneryKinds = [],
  onEnterGreenhouse,
  onEnterPond,
  onOpenLetters,
  sceneryOverlay = null,
}) {
  const scrollRef = useRef(null)
  const svgRef = useRef(null)
  const motionRef = useRef(null)
  const thumbRef = useRef(null)
  const isPanning = layout.width > viewportWidth
  const [showHint, setShowHint] = useState(false)
  const [lanternLit, setLanternLit] = useState(isNight)
  const scenerySet = new Set(sceneryKinds)

  useEffect(() => {
    setLanternLit(isNight)
  }, [isNight])

  const activeAnimals =
    animals ??
    (kindsKey
      ? kindsKey.split(',').filter(Boolean).map((kind) => ({ instanceId: `char:${kind}`, kind, usesRare: false }))
      : [])
  const currentKey = animalsKey ?? activeAnimals.map((a) => a.instanceId).join(',')

  useLayoutEffect(() => {
    if (!svgRef.current) return undefined
    motionRef.current = createBigGardenMotion(svgRef.current, layout, { isNight })
    return () => {
      motionRef.current?.destroy()
      motionRef.current = null
    }
  }, [layout, isNight])

  // Đồng bộ con vật theo instanceId: mua/cất/bán 1 con không làm các con còn lại nhảy chỗ.
  useLayoutEffect(() => {
    motionRef.current?.syncActors(activeAnimals)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentKey, layout, isNight])

  // Khôi phục đoạn đang xem khi quay lại từ Ao sen hoặc Nhà kính.
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el || !isPanning) return
    const saved = Number(sessionStorage.getItem(SCROLL_KEY) || 0)
    if (saved > 0) el.scrollLeft = saved
    const updateThumb = () => {
      if (!thumbRef.current) return
      const sw = el.scrollWidth || 1
      thumbRef.current.style.width = `${Math.min(100, (el.clientWidth / sw) * 100)}%`
      thumbRef.current.style.marginLeft = `${(el.scrollLeft / sw) * 100}%`
    }
    updateThumb()
    let raf = 0
    const onScroll = () => {
      sessionStorage.setItem(SCROLL_KEY, String(Math.round(el.scrollLeft)))
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        updateThumb()
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('scroll', onScroll)
    }
  }, [isPanning, layout.width, viewportWidth])

  // Hiện dòng gợi ý lướt ngang đúng một lần trong phiên.
  useEffect(() => {
    if (!isPanning) return
    if (sessionStorage.getItem(HINT_KEY)) return
    sessionStorage.setItem(HINT_KEY, '1')
    setShowHint(true)
    const timer = setTimeout(() => setShowHint(false), 2200)
    return () => clearTimeout(timer)
  }, [isPanning])

  // Giữ chuột kéo nền cũng lướt ngang được; kéo quá 6px thì không tính là bấm.
  useEffect(() => {
    const el = scrollRef.current
    if (!el || !isPanning) return undefined
    let pan = null
    let panned = false

    const onDown = (event) => {
      panned = false
      if (event.pointerType !== 'mouse' || event.target.closest?.('[data-swing]')) return
      pan = { x: event.clientX, s: el.scrollLeft }
    }
    const onMove = (event) => {
      if (!pan) return
      const dx = event.clientX - pan.x
      if (Math.abs(dx) > 6) panned = true
      if (panned) el.scrollLeft = pan.s - dx
    }
    const onUp = () => {
      pan = null
    }
    const onClickCapture = (event) => {
      if (!panned) return
      panned = false
      event.stopPropagation()
      event.preventDefault()
    }

    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('click', onClickCapture, true)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('click', onClickCapture, true)
    }
  }, [isPanning])

  const { width, height, groundHeight = height, horizon: b, P, sun, house, pond, tree, mill, bushes, props = [], scenery, progress, k } = layout
  const isPhone = viewportWidth < 768
  const handleKey = (event, fn) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      fn()
    }
  }

  // Vòng nét đứt chỉ hiện cho món sắp có (đủ cả 5 mốc 14, 30, 60, 120, 365).
  const nextSpot = (() => {
    const nextDays = progress.next?.days
    if (nextDays === 14) return { x: bushes[1].x, y: bushes[1].y - 8, r: 62 * k, days: 14 }
    if (nextDays === 30) return { x: pond.x, y: pond.y, r: 120 * k, days: 30 }
    if (nextDays === 60) return { x: house.x, y: house.y - 6, r: 120 * k, days: 60 }
    if (nextDays === 120) return { x: tree.x, y: tree.y - 6, r: 84 * k, days: 120 }
    if (nextDays === 365) return { x: mill.x, y: mill.y - 4, r: 68 * k, days: 365 }
    return null
  })()

  return (
    <>
      <div
        ref={scrollRef}
        data-big-garden-pan={isPanning ? 'true' : 'false'}
        className={`absolute inset-0 ${isPanning ? 'overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'overflow-hidden'}`}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: `${width}px`, height: `${height}px` }}
          className="block select-none"
          aria-label="Khu vườn của bạn"
        >
          {/* Trời và mặt trời/trăng theo 4 cảnh */}
          <rect width={width} height={height} fill="var(--sky)" />
          <g aria-hidden="true">
            <circle cx={sun.x} cy={sun.y} r={sun.rOuter} fill="var(--halo-outer)" />
            <circle cx={sun.x} cy={sun.y} r={sun.rInner} fill="var(--halo-inner)" />
            <circle cx={sun.x} cy={sun.y} r={sun.rCore} fill="var(--sun)" />
            {isNight ? (
              [[0.1, 0.1], [0.3, 0.2], [0.45, 0.08], [0.6, 0.22], [0.7, 0.1], [0.2, 0.3], [0.5, 0.28]].map(([rx, ry], i) => (
                <circle key={i} className="bg-glint" cx={P(rx)} cy={height * ry} r="2" fill="#fbefc9" />
              ))
            ) : (
              <path
                transform={`translate(${P(0.52)} ${height * 0.12})`}
                d="M0 50h96a20 20 0 0 0 0-40 34 34 0 0 0-64-10 25 25 0 0 0-32 50z"
                fill="var(--cloud)"
                opacity="0.85"
              />
            )}
          </g>

          {/* Cầu vồng sau đồi (chỉ hiện ban ngày) */}
          {!isNight && scenery && scenerySet.has('rainbow') && (
            <g transform={`translate(${scenery.rainbow.x} ${scenery.rainbow.y}) scale(${scenery.rainbow.scale})`}>
              <g data-toy="rainbow" className="cursor-pointer opacity-50" aria-hidden="true">
                <SceneryArt kind="rainbow" />
              </g>
            </g>
          )}

          {/* Khinh khí cầu trên trời */}
          {scenery && scenerySet.has('balloon') && (
            <g transform={`translate(${scenery.balloon.x} ${scenery.balloon.y}) scale(${scenery.balloon.scale})`}>
              <g data-toy="balloon" className="cursor-pointer" aria-hidden="true">
                <SceneryArt kind="balloon" />
              </g>
            </g>
          )}

          {/* Đồi xa */}
          <path
            d={`M0 ${b + 18}Q${width * 0.35} ${b - 34} ${width * 0.65} ${b + 6}T${width} ${b - 6}V${height}H0z`}
            fill="var(--hill-1)"
            aria-hidden="true"
          />

          {/* Cối xay gió (365 ngày) */}
          {progress.hasMill && (
            <g transform={`translate(${mill.x} ${mill.y}) scale(${mill.scale})`}>
              <g data-toy="mill" className="cursor-pointer" aria-hidden="true">
                <MillArt />
              </g>
            </g>
          )}

          {/* Đồi giữa và đồi gần */}
          <path
            d={`M0 ${b + 66}Q${width * 0.4} ${b + 14} ${width * 0.72} ${b + 56}T${width} ${b + 40}V${height}H0z`}
            fill="var(--hill-2)"
            aria-hidden="true"
          />
          <path
            d={`M0 ${groundHeight * 0.8}Q${width * 0.45} ${groundHeight * 0.72} ${width} ${groundHeight * 0.81}V${height}H0z`}
            fill="var(--hill-3)"
            aria-hidden="true"
          />

          {/* Lối đi */}
          <path
            d={`M${P(0.3)} ${height}C${P(0.36)} ${height * 0.9} ${house.x - 90 * k} ${house.y + 90} ${house.x - 26 * k} ${house.y + 6}H${house.x + 26 * k}C${house.x + 20 * k} ${house.y + 110} ${P(0.5)} ${height * 0.92} ${P(0.44)} ${height}z`}
            fill="var(--bg-path)"
            aria-hidden="true"
          />

          {/* Phụ kiện cỏ, nấm, sỏi, hoa dại (có từ 0 ngày, đứng yên, không nhận chạm) */}
          <g className="pointer-events-none" aria-hidden="true">
            {props.map((item, i) => {
              if (item.kind === 'grass') return <GrassTuft key={i} x={item.x} y={item.y} scale={item.scale} isNear={item.y > height * 0.76} />
              if (item.kind === 'mushroom') return <Mushroom key={i} x={item.x} y={item.y} scale={item.scale} />
              if (item.kind === 'pebbles') return <Pebbles key={i} x={item.x} y={item.y} scale={item.scale} />
              return <Wildflower key={i} x={item.x} y={item.y} scale={item.scale} />
            })}
          </g>

          {/* Cây lớn và xích đu (120 ngày) */}
          {progress.hasTree && (
            <g transform={`translate(${tree.x} ${tree.y}) scale(${tree.scale})`}>
              <g data-toy="tree" className="cursor-pointer" aria-hidden="true">
                <TreeArt />
              </g>
              <g transform="translate(67 -138)">
                <g data-swing="" style={{ cursor: 'grab', touchAction: 'none' }} aria-hidden="true">
                  <SwingArt />
                </g>
              </g>
            </g>
          )}

          {/* Nhà kính (60 ngày) */}
          {progress.hasHouse && (
            <g transform={`translate(${house.x} ${house.y}) scale(${house.scale})`}>
              <g
                className="big-hot"
                role="button"
                tabIndex={0}
                aria-label="Vào nhà kính"
                onClick={onEnterGreenhouse}
                onKeyDown={(e) => handleKey(e, onEnterGreenhouse)}
              >
                <GreenhouseItemArt isNight={isNight} />
              </g>
            </g>
          )}

          {/* 3 bụi hoa (14 ngày) */}
          {progress.hasBush &&
            bushes.map((bush, i) => (
              <g key={i} transform={`translate(${bush.x} ${bush.y}) scale(${bush.scale})`}>
                <g data-toy="bush" className="cursor-pointer" aria-hidden="true">
                  <BushArt />
                </g>
              </g>
            ))}

          {/* Ao sen (30 ngày): bấm hoặc nhấn Enter/Space mở trang Ao sen */}
          {progress.hasPond && (
            <g transform={`translate(${pond.x} ${pond.y}) scale(${pond.scale})`}>
              <g
                className="big-hot"
                role="button"
                tabIndex={0}
                aria-label="Xuống ao sen"
                onClick={onEnterPond}
                onKeyDown={(e) => handleKey(e, onEnterPond)}
              >
                <PondArt />
              </g>
            </g>
          )}

          {/* Vòng nét đứt duy nhất cho món sắp mở khóa */}
          {nextSpot && <SpotPlaceholder {...nextSpot} />}

          {/* Cảnh vật trên mặt đất (mục 2.20) */}
          {scenery && scenerySet.has('bench') && (
            <g transform={`translate(${scenery.bench.x} ${scenery.bench.y}) scale(${scenery.bench.scale})`}>
              <g data-toy="bench" className="cursor-pointer" aria-hidden="true">
                <SceneryArt kind="bench" />
              </g>
            </g>
          )}
          {scenery && scenerySet.has('basket') && (
            <g transform={`translate(${scenery.basket.x} ${scenery.basket.y}) scale(${scenery.basket.scale})`}>
              <g data-toy="basket" className="cursor-pointer" aria-hidden="true">
                <SceneryArt kind="basket" />
              </g>
            </g>
          )}
          {scenery && scenerySet.has('pinwheel') && (
            <g transform={`translate(${scenery.pinwheel.x} ${scenery.pinwheel.y}) scale(${scenery.pinwheel.scale})`}>
              <g data-toy="pinwheel" className="cursor-pointer" aria-hidden="true">
                <SceneryArt kind="pinwheel" />
              </g>
            </g>
          )}
          {scenery && scenerySet.has('jar') && (
            <g transform={`translate(${scenery.jar.x} ${scenery.jar.y}) scale(${scenery.jar.scale})`}>
              <g data-toy="jar" className="cursor-pointer" aria-hidden="true">
                <SceneryArt kind="jar" />
              </g>
            </g>
          )}
          {scenery && scenerySet.has('lantern') &&
            scenery.lanterns.map((pt, idx) => (
              <g key={idx} transform={`translate(${pt.x} ${pt.y}) scale(${pt.scale})`}>
                <g
                  data-toy="lantern"
                  className="cursor-pointer"
                  aria-hidden="true"
                  onClick={() => setLanternLit((prev) => !prev)}
                >
                  <SceneryArt kind="lantern" lit={lanternLit} />
                </g>
              </g>
            ))}
          {scenery && scenerySet.has('mailbox') && (
            <g transform={`translate(${scenery.mailbox.x} ${scenery.mailbox.y}) scale(${scenery.mailbox.scale})`}>
              <g
                className="big-hot cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label="Hòm thư, mở trang Thư tương lai"
                onClick={onOpenLetters}
                onKeyDown={(e) => handleKey(e, onOpenLetters)}
              >
                <SceneryArt kind="mailbox" />
              </g>
            </g>
          )}

          {/* Các cảnh vật mở bằng điều kiện (Chặng 3) */}
          {sceneryOverlay}

          {/* Nhân vật đang bật (định danh theo instanceId để hỗ trợ nhiều con cùng loài) */}
          <g data-actors="" aria-hidden="true">
            {activeAnimals.map((animal) => (
              <g
                key={animal.instanceId}
                data-big-guest={animal.instanceId}
                data-kind={animal.kind}
                className={`guest-${animal.kind} cursor-pointer`}
              >
                <circle r="28" cy="-16" fill="transparent" />
                <g className="guest-in">
                  <g transform={`scale(${GUEST_SIZES[animal.kind] * k})`}>
                    <Guest kind={animal.kind} rare={Boolean(animal.usesRare)} />
                  </g>
                </g>
              </g>
            ))}
          </g>

          {/* Lớp hiệu ứng tạm: cánh hoa, lá, táo, trái tim */}
          <g data-fx="" className="pointer-events-none" aria-hidden="true" />
        </svg>
      </div>

      {/* Thanh chỉ báo đoạn đang xem khi lướt ngang */}
      {isPanning && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed right-4 bottom-[calc(108px+env(safe-area-inset-bottom))] z-20 h-2 w-24 rounded-full bg-black/25 md:bottom-7"
        >
          <span
            ref={thumbRef}
            className="block h-2 rounded-full bg-cream"
            style={{ width: `${Math.min(100, (viewportWidth / Math.max(1, layout.width)) * 100)}%`, marginLeft: '0%' }}
          />
        </div>
      )}

      {showHint && (
        <div
          role="status"
          className="pointer-events-none fixed bottom-[calc(146px+env(safe-area-inset-bottom))] left-1/2 z-30 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full bg-card px-5 py-2.5 text-center text-sm font-semibold text-ink shadow-md md:bottom-14 md:left-[calc(50%+128px)]"
        >
          Lướt ngang để xem hết khu vườn
        </div>
      )}

      {isNight && activeAnimals.length > 0 && <Fireflies isPhone={isPhone} />}
    </>
  )
}
