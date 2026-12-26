// Hình vẽ SVG toàn cảnh Khu vườn lớn ở trang chủ (/?xem=vuon).
// Dùng khung cuộn ngang có sẵn của trình duyệt khi cảnh rộng hơn màn hình (điện thoại, iPad dọc).
// Lưu đoạn đang xem vào sessionStorage khi rời sang /ao-sen hoặc /nha-kinh rồi quay lại.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../lib/AuthContext.jsx'
import { createBigGardenMotion } from '../lib/bigGardenMotion.js'
import { getGreenhouseLamp } from '../lib/greenhouseLamp.js'
import {
  buildSpotValue,
  clampTo,
  isSkyScenery,
  near,
  okAt,
  resolveSceneryPositions,
} from '../lib/sceneryLayout.js'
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
import { Mushroom, Pebbles, Wildflower } from './GardenProps.jsx'
import Guest from './Guest.jsx'
import SceneryArt from './SceneryArt.jsx'

const GUEST_SIZES = { butterfly: 1.05, bee: 0.78, snail: 1.0, bird: 1.05, rabbit: 0.96 }
const SCROLL_KEY = 'dayseye:big-garden-scroll'
const HINT_KEY = 'dayseye:big-garden-pan-hint'

// Các cục mây nhỏ và bụi sao dùng lại đúng lớp CSS của scenePlay.js / sceneDrag.js.
const CLOUD_PUFFS = [
  [-104, -2, 0.62, 0, false], [-62, -40, 0.4, 0.18, true], [-34, -76, 0.66, 0.06, false],
  [20, -62, 0.42, 0.26, true], [58, -66, 0.56, 0.1, false], [84, -22, 0.4, 0.32, false],
  [110, 14, 0.6, 0.04, true], [62, 48, 0.5, 0.22, false], [22, 72, 0.42, 0.14, false],
  [-18, 54, 0.62, 0.08, true], [-78, 42, 0.5, 0.28, false],
]
const MOON_DUST = [[-120, -70], [-80, 95], [110, -100], [125, 55], [15, -130], [-30, 120]]
const STARS = [[0.1, 0.1, 2], [0.3, 0.2, 2], [0.45, 0.08, 2.6], [0.6, 0.22, 2], [0.7, 0.1, 2.6], [0.2, 0.3, 2], [0.5, 0.28, 2]]

function InteractiveGrassTuft({ id, x, y, scale, isNight }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g data-tuft={id} data-x={x} data-y={y} className="cursor-pointer" aria-hidden="true">
        <rect x="-32" y="-34" width="64" height="44" fill="transparent" />
        <path
          d="M-3 0C-9 -8 -14 -14 -19 -17C-16 -9 -12 -3 -8 0zM-2 0C-5 -12 -6 -20 -5 -28C1 -19 3 -9 3 0zM4 0C6 -9 11 -16 18 -21C17 -11 13 -4 9 0z"
          fill={isNight ? '#46705a' : '#4f7d2c'}
        />
      </g>
    </g>
  )
}

export default function BigGardenArt({
  layout,
  viewportWidth,
  isNight,
  animals,
  animalsKey,
  kindsKey,
  sceneryKinds = [],
  sceneryRows = [],
  onSaveSpot,
  onEnterGreenhouse,
  onEnterPond,
  onOpenLetters,
  sceneryOverlay = null,
  active = true,
  resetScrollTick = 0,
}) {
  const { user } = useAuth() ?? {}
  const scrollRef = useRef(null)
  const svgRef = useRef(null)
  const motionRef = useRef(null)
  const thumbRef = useRef(null)
  const dragSuppressRef = useRef(false)
  const activeRef = useRef(active)
  activeRef.current = active
  const isPanning = layout.width > viewportWidth
  const [showHint, setShowHint] = useState(false)
  const [lanternLit, setLanternLit] = useState(isNight)
  const [lampOn, setLampOn] = useState(() => getGreenhouseLamp(user?.id))
  const [saveError, setSaveError] = useState('')
  const [localSpots, setLocalSpots] = useState(null)

  useEffect(() => {
    setLanternLit(isNight)
  }, [isNight])

  useEffect(() => {
    setLampOn(getGreenhouseLamp(user?.id))
  }, [user?.id])

  const spotsByKind = useMemo(() => {
    const map = {}
    for (const row of sceneryRows) {
      if (row.spot) map[row.kind] = row.spot
    }
    return map
  }, [sceneryRows])

  const resolvedPositions = useMemo(
    () => resolveSceneryPositions(layout, spotsByKind, sceneryKinds),
    [layout, spotsByKind, sceneryKinds],
  )
  const positions = localSpots ?? resolvedPositions
  const positionsRef = useRef(positions)
  positionsRef.current = positions

  useEffect(() => {
    setLocalSpots(null)
  }, [resolvedPositions])

  const activeAnimals =
    animals ??
    (kindsKey
      ? kindsKey.split(',').filter(Boolean).map((kind) => ({ instanceId: `char:${kind}`, kind, usesRare: false }))
      : [])
  const currentKey = animalsKey ?? activeAnimals.map((a) => a.instanceId).join(',')

  useLayoutEffect(() => {
    if (!svgRef.current) return undefined
    motionRef.current = createBigGardenMotion(svgRef.current, layout, { isNight, active: activeRef.current })
    motionRef.current.updateSceneryPositions(positionsRef.current)
    return () => {
      motionRef.current?.destroy()
      motionRef.current = null
    }
  }, [layout, isNight])

  useEffect(() => {
    motionRef.current?.setActive(active)
  }, [active])

  useEffect(() => {
    motionRef.current?.updateSceneryPositions(positions)
  }, [positions])

  useLayoutEffect(() => {
    motionRef.current?.syncActors(activeAnimals)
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

  // Khi vuốt từ "Tháng này" sang, đưa khu vườn về mép trái (còn quay lại từ Ao sen / Nhà kính vẫn giữ SCROLL_KEY).
  useLayoutEffect(() => {
    if (resetScrollTick <= 0) return
    sessionStorage.removeItem(SCROLL_KEY)
    if (scrollRef.current) scrollRef.current.scrollLeft = 0
    if (thumbRef.current) thumbRef.current.style.marginLeft = '0%'
  }, [resetScrollTick])

  useEffect(() => {
    if (!isPanning || !active) return
    if (sessionStorage.getItem(HINT_KEY)) return
    sessionStorage.setItem(HINT_KEY, '1')
    setShowHint(true)
    const timer = setTimeout(() => setShowHint(false), 2200)
    return () => clearTimeout(timer)
  }, [isPanning, active])

  // Giữ chuột kéo nền để lướt ngang; bỏ qua nếu bắt đầu từ xích đu, cảnh vật hoặc bầu trời.
  useEffect(() => {
    const el = scrollRef.current
    if (!el || !isPanning || !active) return undefined
    let pan = null
    let panned = false

    const onDown = (event) => {
      panned = false
      if (event.pointerType !== 'mouse') return
      if (event.target.closest?.('[data-swing],[data-mv],[data-play="sun"],[data-play="cloud"]')) return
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
      if (!panned && !dragSuppressRef.current) return
      panned = false
      dragSuppressRef.current = false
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
  }, [isPanning, active])

  // Kéo thả 8 cảnh vật (bật "Giảm chuyển động" vẫn kéo được).
  useEffect(() => {
    const svg = svgRef.current
    const view = scrollRef.current
    if (!svg || !view || !active) return undefined
    let drag = null

    const beginDrag = () => {
      if (!drag || drag.active) return
      drag.active = true
      document.documentElement.setAttribute('data-dragging', '')
      drag.el.classList.add('mv-lift')
      navigator.vibrate?.(12)
    }

    const onDown = (event) => {
      const el = event.target.closest?.('[data-mv]')
      if (!el || event.button !== 0) return
      const key = el.dataset.mv
      const current = positionsRef.current[key]
      if (!current) return
      drag = {
        el,
        key,
        pointerId: event.pointerId,
        isMouse: event.pointerType === 'mouse',
        startX: event.clientX,
        startY: event.clientY,
        scroll0: view.scrollLeft,
        x0: current.x,
        y0: current.y,
        at: [current.x, current.y],
        active: false,
        timer: 0,
      }
      if (!drag.isMouse) drag.timer = setTimeout(beginDrag, 300)
    }

    const onMove = (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return
      const dx = event.clientX - drag.startX
      const dy = event.clientY - drag.startY
      if (!drag.active) {
        if (Math.hypot(dx, dy) <= 6) return
        if (drag.isMouse) {
          beginDrag()
        } else {
          clearTimeout(drag.timer)
          drag = null
          return
        }
      }
      if (isPanning) {
        if (event.clientX > viewportWidth - 46) view.scrollLeft += 9
        else if (event.clientX < 46) view.scrollLeft -= 9
      }
      const [nx, ny] = clampTo(drag.key, drag.x0 + dx + (view.scrollLeft - drag.scroll0), drag.y0 + dy, layout)
      drag.at = [nx, ny]
      drag.el.setAttribute('transform', `translate(${nx} ${ny - 8})`)
      const valid = okAt(drag.key, nx, ny, layout, positionsRef.current)
      drag.el.classList.toggle('mv-no', !valid)
    }

    const onTouchMove = (event) => {
      if (drag?.active && event.cancelable) event.preventDefault()
    }

    const finish = (event, cancelled = false) => {
      if (!drag || event.pointerId !== drag.pointerId) return
      clearTimeout(drag.timer)
      const q = drag
      drag = null
      if (!q.active) return

      document.documentElement.removeAttribute('data-dragging')
      q.el.classList.remove('mv-lift', 'mv-no')
      dragSuppressRef.current = true
      setTimeout(() => {
        dragSuppressRef.current = false
      }, 80)

      const [fx, fy] = !cancelled ? near(q.key, q.at[0], q.at[1], layout, positionsRef.current) : [q.x0, q.y0]
      q.el.setAttribute('transform', `translate(${fx} ${fy})`)
      if (cancelled) return

      const prevPositions = { ...positionsRef.current }
      const nextPositions = { ...prevPositions, [q.key]: { ...prevPositions[q.key], x: fx, y: fy } }
      setLocalSpots(nextPositions)
      motionRef.current?.updateSceneryPositions(nextPositions)

      if (onSaveSpot) {
        const kind = q.key.startsWith('lantern:') ? 'lantern' : q.key
        const spotValue = buildSpotValue(q.key, fx, fy, layout, prevPositions)
        onSaveSpot(kind, spotValue).then((err) => {
          if (err) {
            setLocalSpots(prevPositions)
            motionRef.current?.updateSceneryPositions(prevPositions)
            setSaveError(err)
            setTimeout(() => setSaveError((cur) => (cur === err ? '' : cur)), 3200)
          }
        })
      }
    }

    const onContext = (event) => {
      if (event.target.closest?.('[data-mv]')) event.preventDefault()
    }

    const onClickCapture = (event) => {
      if (!dragSuppressRef.current) return
      dragSuppressRef.current = false
      event.stopPropagation()
      event.preventDefault()
    }

    const onPointerUp = (e) => finish(e, false)
    const onPointerCancel = (e) => finish(e, true)

    svg.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    svg.addEventListener('touchmove', onTouchMove, { passive: false })
    svg.addEventListener('contextmenu', onContext)
    svg.addEventListener('click', onClickCapture, true)
    return () => {
      if (drag) clearTimeout(drag.timer)
      svg.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      svg.removeEventListener('touchmove', onTouchMove)
      svg.removeEventListener('contextmenu', onContext)
      svg.removeEventListener('click', onClickCapture, true)
    }
  }, [layout, isPanning, viewportWidth, onSaveSpot, active])

  const { width, height, groundHeight = height, horizon: b, P, sun, house, pond, tree, mill, bushes, props = [], progress, k } = layout
  const isPhone = viewportWidth < 768
  const handleKey = (event, fn) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      fn()
    }
  }

  const nextSpot = (() => {
    const nextDays = progress.next?.days
    if (nextDays === 14) return { x: bushes[1].x, y: bushes[1].y - 8, r: 62 * k, days: 14 }
    if (nextDays === 30) return { x: pond.x, y: pond.y, r: 120 * k, days: 30 }
    if (nextDays === 60) return { x: house.x, y: house.y - 6, r: 120 * k, days: 60 }
    if (nextDays === 120) return { x: tree.x, y: tree.y - 6, r: 84 * k, days: 120 }
    if (nextDays === 365) return { x: mill.x, y: mill.y - 4, r: 68 * k, days: 365 }
    return null
  })()

  // Món đứng thấp hơn (y lớn hơn) vẽ sau để đè lên món đứng cao hơn.
  const groundScenery = Object.entries(positions)
    .filter(([key]) => !isSkyScenery(key))
    .sort((a, bItem) => a[1].y - bItem[1].y)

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
          {/* Trời và mặt trời/trăng tương tác như trang chủ */}
          <rect width={width} height={height} fill="var(--sky)" />
          <g transform={`translate(${sun.x} ${sun.y})`}>
            <g data-play="sun">
              <circle r={sun.rOuter} fill="var(--halo-outer)" />
              <circle r={sun.rInner} fill="var(--halo-inner)" />
              <circle className="sun-ring extra" r={sun.rOuter} fill="none" stroke="var(--sun)" strokeWidth="7" />
              <circle className="sun-ring extra" style={{ animationDelay: '0.3s' }} r={sun.rOuter} fill="none" stroke="var(--sun)" strokeWidth="4" />
              <g className="sun-rays extra" fill="var(--sun)">
                {Array.from({ length: 12 }, (_, i) => (
                  <path key={i} d={`M-6 ${-sun.rCore - 10}L0 ${-sun.rCore - 34}L6 ${-sun.rCore - 10}z`} transform={`rotate(${i * 30})`} />
                ))}
              </g>
              <circle className="sun-ball" r={sun.rCore} fill="var(--sun)" />
              <clipPath id="bg-moon-clip">
                <circle r={sun.rCore} />
              </clipPath>
              <g clipPath="url(#bg-moon-clip)">
                <circle className="moon-shade extra" r={sun.rCore * 1.06} fill="var(--moon-shade)" />
              </g>
              {MOON_DUST.map(([dx, dy], i) => (
                <path
                  key={i}
                  className="moon-dust extra"
                  style={{ '--fly-x': `${dx}px`, '--fly-y': `${dy}px`, animationDelay: `${i * 0.08}s` }}
                  d="M0 -11Q1.3 -1.3 11 0Q1.3 1.3 0 11Q-1.3 1.3 -11 0Q-1.3 -1.3 0 -11z"
                  fill="var(--star)"
                />
              ))}
            </g>
          </g>

          {isNight ? (
            <>
              {STARS.map(([rx, ry, r], i) => (
                <g key={i} transform={`translate(${P(rx)} ${height * ry})`}>
                  <g data-play="star" className="cursor-pointer">
                    <circle r="22" fill="transparent" />
                    <circle className="star-dot" r={r} fill="var(--star)" />
                    <path
                      className="star-spark extra"
                      d="M0 -13Q1.5 -1.5 13 0Q1.5 1.5 0 13Q-1.5 1.5 -13 0Q-1.5 -1.5 0 -13z"
                      fill="var(--star)"
                    />
                  </g>
                </g>
              ))}
              <g transform={`translate(${P(0.78)} ${height * 0.05})`}>
                <g className="shooting-star extra">
                  <path d="M4 52L112 5" stroke="var(--star)" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
                  <circle cx="5" cy="52" r="4" fill="var(--star)" />
                </g>
              </g>
            </>
          ) : (
            <g transform={`translate(${isPanning ? P(0.33) : P(0.52)} ${height * (isPanning ? 0.265 : 0.12)})`}>
              <g data-play="cloud">
                {CLOUD_PUFFS.map(([px, py, sc, delay, isCandy], i) => (
                  <g key={i} transform={`translate(50 20) scale(${sc})`}>
                    <g
                      className="puff extra"
                      style={{ '--fly-x': `${px / sc}px`, '--fly-y': `${py / sc}px`, animationDelay: `${delay}s` }}
                      fill={isCandy ? 'var(--candy)' : 'var(--puff, var(--cloud))'}
                    >
                      <g opacity="0.4">
                        <circle cx="-9" cy="3" r="13" />
                        <circle cx="9" cy="4" r="13" />
                        <circle cy="-6" r="14" />
                      </g>
                      <circle cx="-9" cy="3" r="9" />
                      <circle cx="9" cy="4" r="9" />
                      <circle cy="-6" r="10" />
                      <circle cy="6" r="9" />
                    </g>
                  </g>
                ))}
                <g className="cloud-body">
                  <path
                    d="M0 50h96a20 20 0 0 0 0-40 34 34 0 0 0-64-10 25 25 0 0 0-32 50z"
                    fill="var(--cloud)"
                    opacity="0.85"
                  />
                </g>
              </g>
            </g>
          )}

          {/* Cầu vồng sau đồi (chỉ hiện ban ngày, kéo ngang được) */}
          {!isNight && positions.rainbow && (
            <g data-mv="rainbow" transform={`translate(${positions.rainbow.x} ${positions.rainbow.y})`}>
              <g transform={`scale(${positions.rainbow.scale})`}>
                <g data-toy="rainbow" className="cursor-pointer opacity-50" aria-hidden="true">
                  <SceneryArt kind="rainbow" />
                </g>
              </g>
            </g>
          )}

          {/* Khinh khí cầu trên trời (kéo được) */}
          {positions.balloon && (
            <g data-mv="balloon" transform={`translate(${positions.balloon.x} ${positions.balloon.y})`}>
              <g transform={`scale(${positions.balloon.scale})`}>
                <g data-toy="balloon" className="cursor-pointer" aria-hidden="true">
                  <SceneryArt kind="balloon" />
                </g>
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

          {/* Phụ kiện cỏ (chạm ra côn trùng), nấm, sỏi, hoa dại */}
          <g aria-hidden="true">
            {props.map((item, i) => {
              if (item.kind === 'grass') {
                return <InteractiveGrassTuft key={i} id={`t${i}`} x={item.x} y={item.y} scale={item.scale} isNight={isNight} />
              }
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

          {/* Nhà kính (60 ngày): không còn biển chữ, bấm thẳng vào hình để mở */}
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
                <GreenhouseItemArt isNight={isNight} lampOn={lampOn} />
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

          {/* Ao sen (30 ngày): không còn biển chữ, bấm thẳng vào hình để mở */}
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

          {/* Cảnh vật trên mặt đất: sắp theo y để món thấp hơn vẽ đè lên món cao hơn */}
          {groundScenery.map(([key, pt]) => {
            if (key === 'mailbox') {
              return (
                <g key={key} data-mv={key} transform={`translate(${pt.x} ${pt.y})`}>
                  <g transform={`scale(${pt.scale})`}>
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
                </g>
              )
            }
            if (key.startsWith('lantern:')) {
              return (
                <g key={key} data-mv={key} transform={`translate(${pt.x} ${pt.y})`}>
                  <g transform={`scale(${pt.scale})`}>
                    <g
                      data-toy="lantern"
                      className="cursor-pointer"
                      aria-hidden="true"
                      onClick={() => setLanternLit((prev) => !prev)}
                    >
                      <SceneryArt kind="lantern" lit={lanternLit} />
                    </g>
                  </g>
                </g>
              )
            }
            return (
              <g key={key} data-mv={key} transform={`translate(${pt.x} ${pt.y})`}>
                <g transform={`scale(${pt.scale})`}>
                  <g data-toy={key} className="cursor-pointer" aria-hidden="true">
                    <SceneryArt kind={key} />
                  </g>
                </g>
              </g>
            )
          })}

          {sceneryOverlay}

          {/* Nhân vật đang bật */}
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

          {/* Lớp hiệu ứng tạm: cánh hoa, lá, táo, trái tim, côn trùng */}
          <g data-fx="" className="pointer-events-none" aria-hidden="true" />
        </svg>
      </div>

      {/* Thanh chỉ báo đoạn đang xem khi lướt ngang */}
      {isPanning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-[calc(108px+env(safe-area-inset-bottom))] z-20 h-2 w-24 rounded-full bg-black/25 md:bottom-7"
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
          className="pointer-events-none absolute bottom-[calc(146px+env(safe-area-inset-bottom))] left-1/2 z-30 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full bg-card px-5 py-2.5 text-center text-sm font-semibold text-ink shadow-md md:bottom-14 md:left-[calc(50%+128px)]"
        >
          Lướt ngang để xem hết khu vườn
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="pointer-events-none absolute top-20 left-1/2 z-30 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full bg-highlight px-5 py-2 text-center text-sm font-semibold text-on-brand shadow-md"
        >
          {saveError}
        </div>
      )}

      {isNight && activeAnimals.length > 0 && <Fireflies isPhone={isPhone} />}
    </>
  )
}
