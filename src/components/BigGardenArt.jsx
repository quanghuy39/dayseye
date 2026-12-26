// Hình vẽ SVG toàn cảnh Khu vườn lớn ở trang chủ (/?xem=vuon).
// Dùng lại Guest.jsx cho mọi nhân vật đang bật. Phần chuyển động nằm ở src/lib/bigGardenMotion.js.
import { useLayoutEffect, useRef } from 'react'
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
import Guest from './Guest.jsx'

const GUEST_SIZES = { butterfly: 1.05, bee: 0.78, snail: 1.0, bird: 1.05, rabbit: 0.96 }
const GUEST_VIEWBOX = {
  butterfly: '-28 -45 56 50',
  bee: '-28 -45 56 50',
  snail: '-22 -32 48 36',
  bird: '-34 -48 66 52',
  rabbit: '-30 -66 60 70',
}

export default function BigGardenArt({ layout, isNight, kinds, onEnterGreenhouse }) {
  const svgRef = useRef(null)
  const motionRef = useRef(null)

  useLayoutEffect(() => {
    if (!svgRef.current) return undefined
    motionRef.current = createBigGardenMotion(svgRef.current, layout, { isNight, kinds })
    return () => {
      motionRef.current?.destroy()
      motionRef.current = null
    }
  }, [layout, isNight, kinds])

  const { width, height, horizon: b, P, sun, house, pond, tree, mill, bushes, progress, k, wide } = layout
  const isPhone = !wide
  const handleKey = (event, fn) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      fn()
    }
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="block size-full select-none"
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
          d={`M0 ${height * 0.8}Q${width * 0.45} ${height * 0.72} ${width} ${height * 0.81}V${height}H0z`}
          fill="var(--hill-3)"
          aria-hidden="true"
        />

        {/* Lối đi */}
        <path
          d={`M${P(0.3)} ${height}C${P(0.36)} ${height * 0.9} ${house.x - 90 * k} ${house.y + 90} ${house.x - 26 * k} ${house.y + 6}H${house.x + 26 * k}C${house.x + 20 * k} ${house.y + 110} ${P(0.5)} ${height * 0.92} ${P(0.44)} ${height}z`}
          fill="var(--bg-path)"
          aria-hidden="true"
        />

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

        {/* Nhà kính (60 ngày) hoặc vòng nét đứt */}
        {progress.hasHouse ? (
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
        ) : (
          <SpotPlaceholder x={house.x} y={house.y - 6} r={120 * k} days={60} />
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

        {/* Ao sen (30 ngày) hoặc vòng nét đứt */}
        {progress.hasPond ? (
          <g transform={`translate(${pond.x} ${pond.y}) scale(${pond.scale})`}>
            <g
              data-toy="pond"
              role="button"
              tabIndex={0}
              aria-label="Ao sen"
              className="cursor-pointer"
            >
              <PondArt />
            </g>
          </g>
        ) : (
          <SpotPlaceholder x={pond.x} y={pond.y} r={130 * k} days={30} />
        )}

        {/* Nhân vật đang bật (đủ tất cả trên cả desktop và điện thoại) */}
        <g data-actors="" aria-hidden="true">
          {kinds.map((kind) => (
            <g key={kind} data-big-guest={kind} className={`guest-${kind} cursor-pointer`}>
              <circle r="28" cy="-16" fill="transparent" />
              <g className="guest-in">
                <g transform={`scale(${GUEST_SIZES[kind] * k})`}>
                  <Guest kind={kind} />
                </g>
              </g>
            </g>
          ))}
        </g>

        {/* Lớp hiệu ứng tạm: cánh hoa, lá, táo, trái tim, gợn sóng */}
        <g data-fx="" className="pointer-events-none" aria-hidden="true" />
      </svg>

      {isNight && kinds.length > 0 && <Fireflies isPhone={isPhone} />}
    </div>
  )
}
