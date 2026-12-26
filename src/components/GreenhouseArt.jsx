// Hình vẽ bên trong Nhà kính: tường kính, sàn gỗ, 12 ô kệ (2 bên × 2 kệ × 3 ô trên desktop,
// 4 kệ × 3 ô trên điện thoại), bàn gỗ ở giữa có bình hoa & bình tưới, đèn treo và bướm bay.
import { getStems, isBouquetOpen } from '../lib/bouquet.js'
import { WateringCan } from './DayPlant.jsx'
import Guest from './Guest.jsx'
import MiniBouquet from './MiniBouquet.jsx'

export default function GreenhouseArt({
  width,
  height,
  year,
  today,
  firstMonth,
  monthStates,
  vaseMonth,
  vaseInfo,
  vaseDays,
  lampOn,
  watering,
  isNight,
  showButterfly,
  butterflyRare = false,
  onToggleLamp,
  onWater,
  onOpenMonth,
  onRetryMonth,
}) {
  const wide = width >= 760
  const floor = height * (wide ? 0.86 : 0.84)
  const cols = wide ? 12 : 5
  const thisMonth = today.slice(0, 7)

  const cells = wide
    ? [0.09, 0.2, 0.31, 0.69, 0.8, 0.91]
        .flatMap((x, i) => [[x, 0.5, i], [x, 0.79, i + 6]])
        .sort((a, b) => a[2] - b[2])
    : [0.25, 0.39, 0.53, 0.67].flatMap((y, r) => [0.19, 0.5, 0.81].map((x, q) => [x, y, r * 3 + q]))

  const bk = wide ? Math.min(1.02, (width * 0.1) / 118, (height * 0.25) / 150) : Math.min((width * 0.28) / 118, (height * 0.108) / 146)
  const shelf = (x1, x2, y, key) => (
    <g key={key}>
      <rect x={width * x1} y={height * y} width={width * (x2 - x1)} height="11" rx="5" fill="var(--bg-wood)" />
      <path
        d={`M${width * x1 + 24} ${height * y + 10}v20q16 -4 22 -20M${width * x2 - 24} ${height * y + 10}v20q-16 -4 -22 -20`}
        fill="none"
        stroke="var(--bg-wood-dark)"
        strokeWidth="5"
      />
    </g>
  )

  const lampY = height * (wide ? 0.2 : 0.115)
  const tableScale = wide ? 1.2 : 0.66
  const tableY = wide ? floor - 70 : height * 0.925
  const vaseStems = vaseDays ? getStems(vaseDays) : []

  const handleKey = (e, fn) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fn()
    }
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="block size-full select-none" aria-label={`Nhà kính năm ${year}`}>
      <defs>
        <radialGradient id="gh-lamp-glow" cx="0.5" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#ffdf94" stopOpacity={isNight ? 0.58 : 0.35} />
          <stop offset="1" stopColor="#ffdf94" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Nền trời và đồi nhìn qua kính */}
      <rect width={width} height={height} fill="var(--gh-sky)" />
      <circle cx={width * 0.8} cy={height * 0.2} r={height * 0.07} fill="var(--sun)" aria-hidden="true" />
      <path
        d={`M0 ${height * 0.6}Q${width * 0.3} ${height * 0.48} ${width * 0.6} ${height * 0.58}T${width} ${height * 0.54}V${height}H0z`}
        fill="var(--gh-hill-1)"
        aria-hidden="true"
      />
      <path
        d={`M0 ${height * 0.72}Q${width * 0.4} ${height * 0.62} ${width} ${height * 0.7}V${height}H0z`}
        fill="var(--gh-hill-2)"
        aria-hidden="true"
      />

      {/* Khung vòm kính */}
      <g fill="none" stroke="var(--bg-frame)" strokeLinecap="round" strokeWidth="6" aria-hidden="true">
        {Array.from({ length: cols + 1 }, (_, i) => (
          <path
            key={i}
            d={`M${(width * i) / cols} ${floor}V${height * 0.24}Q${width * ((i / cols) * 0.7 + 0.15)} ${height * 0.05} ${width / 2} ${-height * 0.05}`}
          />
        ))}
        <path d={`M0 ${height * 0.24}H${width}M0 ${height * 0.54}H${width}`} />
      </g>

      {/* Sàn gỗ */}
      <rect y={floor} width={width} height={height - floor} fill="var(--bg-wood)" aria-hidden="true" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M${(width * i) / 8} ${height}L${width * (0.5 + (i / 8 - 0.5) * 0.8)} ${floor}`}
          stroke="var(--bg-wood-dark)"
          strokeWidth="3"
          aria-hidden="true"
        />
      ))}
      <rect y={floor} width={width} height="7" fill="var(--bg-wood-dark)" aria-hidden="true" />

      {/* 4 kệ */}
      {wide
        ? [shelf(0.03, 0.37, 0.5, 'l1'), shelf(0.63, 0.97, 0.5, 'r1'), shelf(0.03, 0.37, 0.79, 'l2'), shelf(0.63, 0.97, 0.79, 'r2')]
        : [0.25, 0.39, 0.53, 0.67].map((y) => shelf(0.03, 0.97, y, `m-${y}`))}

      {/* 12 ô tháng trên kệ */}
      {cells.map(([rx, ry], idx) => {
        const monthNum = idx + 1
        const monthId = `${year}-${String(monthNum).padStart(2, '0')}`
        const isFuture = monthId > thisMonth
        const isBeforeFirst = firstMonth && monthId < firstMonth
        const isCurrent = monthId === thisMonth
        const info = monthStates[monthId]
        const label = `Tháng ${monthNum}`
        const isOnTable = monthId === vaseMonth

        if (isFuture || isBeforeFirst) return null

        const stems = info?.days ? getStems(info.days) : []
        const isOpen = isBouquetOpen(monthId, today)
        const hasError = info?.status === 'error'
        const isLoading = info?.status === 'loading'
        const isEmptyPot = !isCurrent && !hasError && !isLoading && (!info || stems.length === 0)
        const clickable = stems.length > 0

        return (
          <g key={monthId} transform={`translate(${width * rx} ${height * ry})`}>
            {hasError ? (
              <foreignObject x="-54" y="-64" width="108" height="60">
                <div className="flex h-full items-center justify-center">
                  <button
                    type="button"
                    onClick={() => onRetryMonth(monthId)}
                    className="min-h-11 rounded-full bg-card px-3 text-xs font-semibold text-ink shadow-xs"
                  >
                    Thử lại
                  </button>
                </div>
              </foreignObject>
            ) : isLoading ? (
              <text y="-24" textAnchor="middle" fontSize="12" fill="var(--ink-soft)">
                Đang tải…
              </text>
            ) : isEmptyPot ? (
              <g aria-label={`${label}, không viết ngày nào`}>
                <path d="M-20 0L-26 -34H26L20 0z" fill="#d9745d" />
                <rect x="-30" y="-42" width="60" height="12" rx="5" fill="#f0957f" />
                <ellipse cy="-36" rx="22" ry="4" fill="#6b4a3a" />
              </g>
            ) : (
              <g
                className={clickable ? 'big-hot' : ''}
                role={clickable ? 'button' : undefined}
                tabIndex={clickable ? 0 : undefined}
                aria-label={
                  clickable
                    ? isOpen
                      ? `Bó hoa ${label}`
                      : `Bó hoa ${label}, đang gom`
                    : label
                }
                onClick={clickable ? () => onOpenMonth(monthId) : undefined}
                onKeyDown={clickable ? (e) => handleKey(e, () => onOpenMonth(monthId)) : undefined}
              >
                <rect x="-50" y={-146 * bk} width="100" height={146 * bk} fill="transparent" />
                <g className={watering ? 'gh-shake' : ''} transform={`scale(${bk})`}>
                  <MiniBouquet stems={stems} month={monthId} isOpen={isOpen} />
                </g>
              </g>
            )}
            {/* Thẻ tên tháng */}
            <g transform={`translate(0 ${wide ? 6 : 5})`} aria-hidden="true">
              <rect x="-34" y="-3" width="68" height={wide ? 24 : 21} rx="8" fill={isOnTable ? '#fdbb2e' : '#fffdf6'} />
              <text y={wide ? 14 : 12} textAnchor="middle" fontSize="13" fontWeight="700" fill="#23211d">
                {label}
              </text>
            </g>
          </g>
        )
      })}

      {/* Bàn gỗ ở giữa (đậm hơn và có viền để nổi rõ khỏi sàn trên điện thoại) */}
      <g transform={`translate(${width / 2} ${tableY})`}>
        <ellipse cx="0" cy={height - tableY - 8} rx={138 * tableScale} ry={12 * tableScale} fill="#000" opacity="0.16" aria-hidden="true" />
        <path
          d={`M${-150 * tableScale} 0H${150 * tableScale}L${138 * tableScale} 16H${-138 * tableScale}z`}
          fill="var(--gh-table)"
          stroke="var(--gh-table-edge)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d={`M${-118 * tableScale} 16V${height - tableY - 12}M${118 * tableScale} 16V${height - tableY - 12}`}
          stroke="var(--gh-table-edge)"
          strokeWidth={12 * tableScale}
          strokeLinecap="round"
        />
        <path d="M-70 0Q0 40 70 0z" fill="#fffdf6" opacity="0.92" aria-hidden="true" />

        {/* Bình hoa trên bàn */}
        {vaseMonth && vaseInfo?.status === 'error' ? (
          <foreignObject x={-64} y={-76} width="128" height="68">
            <div className="flex h-full items-center justify-center">
              <button
                type="button"
                onClick={() => onRetryMonth(vaseMonth)}
                className="press-plain min-h-11 rounded-full border border-line bg-card px-4 text-xs font-semibold text-ink shadow-xs"
              >
                Thử lại
              </button>
            </div>
          </foreignObject>
        ) : vaseMonth && vaseInfo?.status === 'loading' ? (
          <text y={-34 * tableScale} textAnchor="middle" fontSize="12" fill="var(--ink-soft)">
            Đang tải…
          </text>
        ) : vaseMonth && vaseStems.length > 0 ? (
          <g
            className="big-hot"
            role="button"
            tabIndex={0}
            aria-label="Bó hoa trên bàn"
            onClick={() => onOpenMonth(vaseMonth)}
            onKeyDown={(e) => handleKey(e, () => onOpenMonth(vaseMonth))}
          >
            <g className={watering ? 'gh-shake' : ''}>
              <g transform={`translate(0 ${-34 * tableScale}) scale(${tableScale * 1.15})`}>
                <MiniBouquet stems={vaseStems} month={vaseMonth} isOpen />
              </g>
              <path
                d={`M${-22 * tableScale} 0Q${-34 * tableScale} ${-26 * tableScale} ${-20 * tableScale} ${-52 * tableScale}H${20 * tableScale}Q${34 * tableScale} ${-26 * tableScale} ${22 * tableScale} 0z`}
                fill="#8fb6ea"
                fillOpacity="0.92"
              />
              <path
                d={`M${-16 * tableScale} ${-14 * tableScale}Q${-20 * tableScale} ${-28 * tableScale} ${-14 * tableScale} ${-42 * tableScale}`}
                stroke="#fff"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                opacity="0.7"
              />
            </g>
          </g>
        ) : null}

        {/* Bình tưới */}
        <g transform={`translate(${92 * tableScale} 0) scale(${tableScale})`}>
          <g
            className={`cursor-pointer ${watering ? 'gh-shake' : ''}`}
            role="button"
            tabIndex={0}
            aria-label="Tưới hoa trong nhà kính"
            onClick={onWater}
            onKeyDown={(e) => handleKey(e, onWater)}
          >
            <rect x="-32" y="-44" width="84" height="52" fill="transparent" />
            <WateringCan />
          </g>
        </g>
      </g>

      {/* Đèn treo bật/tắt */}
      <g transform={`translate(${width * (wide ? 0.5 : 0.9)} 0)`}>
        <path d={`M0 0V${height * (wide ? 0.17 : 0.085)}`} stroke="#74443a" strokeWidth="3" aria-hidden="true" />
        {lampOn && <circle cy={lampY} r={height * 0.34} fill="url(#gh-lamp-glow)" className="pointer-events-none" aria-hidden="true" />}
        <g
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label={lampOn ? 'Tắt đèn nhà kính' : 'Bật đèn nhà kính'}
          onClick={onToggleLamp}
          onKeyDown={(e) => handleKey(e, onToggleLamp)}
        >
          <path d={`M-34 ${lampY}Q-30 ${lampY - 34} 0 ${lampY - 36}Q30 ${lampY - 34} 34 ${lampY}z`} fill="#d9745d" />
          <circle cy={lampY + 5} r="11" fill={lampOn ? '#ffe9a8' : '#cfc8b6'} />
          <path d={`M22 ${lampY}v26`} stroke="#74443a" strokeWidth="2" />
          <circle cx="22" cy={lampY + 29} r="4.5" fill="#fdbb2e" />
        </g>
      </g>

      {/* Bướm bay trong nhà kính (nếu đã mở và đang bật) */}
      {showButterfly && (
        <g transform={`translate(${width * (wide ? 0.43 : 0.2)} ${height * (wide ? 0.42 : 0.82)})`} aria-hidden="true">
          <g className="gh-butterfly guest-butterfly">
            <g transform={`scale(${wide ? 1 : 0.72})`}>
              <Guest kind="butterfly" rare={butterflyRare} />
            </g>
          </g>
        </g>
      )}

      {/* Tối tắt đèn */}
      {isNight && !lampOn && <rect width={width} height={height} fill="#0b1424" opacity="0.28" className="pointer-events-none" aria-hidden="true" />}
    </svg>
  )
}
