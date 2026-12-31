// Giao diện đang tải dùng chung trên toàn web theo Mẫu 3.1:
// chú ốc sên vườn cõng lá mầm trượt phía trên thanh cỏ mảnh, hoa bật nở phía sau kèm hạt sương nhẹ.
// Hỗ trợ 3 kiểu hiển thị: fullscreen (mở web / khóa sổ), card (thẻ giữa trang có nền trời), inline (trong form / vùng tải).
import { useEffect, useState } from 'react'
import BrandLogo from './BrandLogo.jsx'

// 7 bông hoa nhỏ Dayseye bật nở dọc phía sau lưng ốc sên khi tiến độ chạy qua.
const TRAIL_FLOWERS = [
  { pos: 14, color: '#fdbb2e', stem: 11 },
  { pos: 26, color: '#f3b8c6', stem: 9 },
  { pos: 38, color: '#c6b5f5', stem: 13 },
  { pos: 50, color: '#8fb6ea', stem: 10 },
  { pos: 62, color: '#f0957f', stem: 12 },
  { pos: 74, color: '#ffe09a', stem: 9 },
  { pos: 84, color: '#d4e4a5', stem: 11 },
]

const PETAL_ANGLES = [0, 60, 120, 180, 240, 300]

// Bông hoa 6 cánh phẳng chuẩn Dayseye (không viền đen).
function MiniFlower({ color, stem, scale = 1 }) {
  const width = Math.round(22 * scale)
  const height = Math.round((20 + stem) * scale)
  return (
    <svg
      width={width}
      height={height}
      viewBox={`-11 -11 22 ${22 + stem}`}
      className="block overflow-visible"
      aria-hidden="true"
    >
      <path
        d={`M0 1 Q1.5 ${stem * 0.5} 0 ${stem + 1}`}
        fill="none"
        stroke="var(--stem)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse
        cx="-3.5"
        cy={stem * 0.65}
        rx="3.4"
        ry="1.7"
        transform={`rotate(-24 -3.5 ${stem * 0.65})`}
        fill="var(--hill-3)"
      />
      {PETAL_ANGLES.map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <circle cy="-5.8" r="3.4" fill={color} />
        </g>
      ))}
      <circle r="3.8" fill="#fffdf6" />
    </svg>
  )
}

// Chú ốc sên vườn (khớp Guest.jsx) cõng thêm 2 chiếc lá mầm nhỏ trên vỏ.
function SnailActor({ compact }) {
  return (
    <svg
      viewBox="-24 -34 52 38"
      className="block h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <path d="M-18 0Q-20 -5 -14 -5H12Q15 -5 16 -13Q22 -16 23 -10Q23 0 14 0z" fill="#f3d48c" />
      <path
        d="M18 -14L16 -21M21 -14L23 -21"
        stroke="#f3d48c"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="-21.5" r="1.4" fill="#f3d48c" />
      <circle cx="23" cy="-21.5" r="1.4" fill="#f3d48c" />
      <circle cx="20" cy="-10" r="1.3" fill="#23211d" />
      <circle cx="-1" cy="-12" r="11.5" fill="#d9745d" />
      <path
        d="M-1 -12m-6 1a6 6 0 1 1 7 6a4 4 0 1 1 1 -6"
        fill="none"
        stroke="#fff1cf"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {!compact && (
        <>
          <path d="M-1 -23.5 Q-1 -28 -5 -29 Q-6 -25 -1 -23.5 Z" fill="#9fbe5a" />
          <path d="M-1 -23.5 Q2 -28 5.5 -27.5 Q4.5 -24 -1 -23.5 Z" fill="#5f8a35" />
        </>
      )}
    </svg>
  )
}

function LoaderTrack({ pct, compact }) {
  const trackPct = 6 + pct * 0.88
  const flowers = compact ? TRAIL_FLOWERS.filter((_, i) => i % 2 === 0) : TRAIL_FLOWERS

  return (
    <div className={`gl-wrap ${compact ? 'is-compact' : ''}`}>
      {/* Tầng hoa bật nở phía sau lưng ốc sên */}
      <div className="gl-above" aria-hidden="true">
        {flowers.map((item) => {
          const grown = trackPct >= item.pos + 5
          return (
            <div
              key={item.pos}
              className={`gl-bloom ${grown ? 'is-grown' : ''}`}
              style={{ left: `calc(${item.pos}% - ${compact ? 8 : 11}px)` }}
            >
              <MiniFlower
                color={item.color}
                stem={compact ? Math.max(7, item.stem - 3) : item.stem}
                scale={compact ? 0.78 : 0.92}
              />
            </div>
          )
        })}
        <div className={`gl-goal ${pct >= 94 ? 'is-reached' : ''}`}>
          <MiniFlower color="#fdbb2e" stem={compact ? 11 : 15} scale={compact ? 0.92 : 1.12} />
        </div>
      </div>

      {/* Chú ốc sên trượt ngay trên mép thanh */}
      <div className="gl-snail" style={{ left: `${trackPct}%` }} aria-hidden="true">
        <span className="gl-dew gl-dew-1" />
        <span className="gl-dew gl-dew-2" />
        <SnailActor compact={compact} />
      </div>

      {/* Thanh cỏ mảnh bo tròn */}
      <div className="gl-rail">
        <div className="gl-fill" style={{ width: `${trackPct}%` }} />
      </div>
    </div>
  )
}

export default function GardenLoader({
  message = 'Đang mở khu vườn…',
  slowMessage = 'Mạng hơi chậm một chút, bạn đợi thêm xíu nhé…',
  variant = 'inline',
  progress = null,
  compact = false,
  className = '',
}) {
  const [autoPct, setAutoPct] = useState(8)
  const [isSlow, setIsSlow] = useState(false)

  // Khi không truyền tiến độ thật, chạy mượt theo đường cong tiệm cận tới 88% để không bị đơ.
  useEffect(() => {
    if (typeof progress === 'number') return undefined
    let frameId = 0
    const start = performance.now()
    const step = (now) => {
      const elapsedSec = (now - start) / 1000
      const next = Math.min(88, 8 + 80 * (1 - Math.exp(-elapsedSec / 3.8)))
      setAutoPct(next)
      if (next < 87.8) frameId = requestAnimationFrame(step)
    }
    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [progress])

  // Sau 4 giây vẫn đang tải thì hiện thêm lời nhắn dịu khi mạng yếu.
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [])

  const pct = typeof progress === 'number' ? Math.max(0, Math.min(100, progress)) : autoPct

  const body = (
    <div
      role="status"
      aria-live="polite"
      className={`gl-body ${compact ? 'is-compact' : ''} ${className}`}
    >
      <LoaderTrack pct={pct} compact={compact} />
      <p className={compact ? 'text-[13px] font-medium text-ink-soft' : 'text-[15px] font-medium text-ink'}>
        {message}
      </p>
      {isSlow && slowMessage && (
        <p className="gl-slow text-[13px] text-ink-soft">{slowMessage}</p>
      )}
    </div>
  )

  if (variant === 'fullscreen') {
    return (
      <div className="gl-screen">
        <svg
          className="gl-hills"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          <circle cx="720" cy="280" r="260" fill="var(--halo-outer)" />
          <circle cx="720" cy="280" r="180" fill="var(--halo-inner)" />
          <circle cx="720" cy="280" r="105" fill="var(--sun)" />
          <path d="M0 640 C260 660 440 580 760 595 C1060 610 1240 650 1440 615 V900 H0 Z" fill="var(--hill-1)" />
          <path d="M0 725 C310 690 590 745 920 710 C1180 682 1320 725 1440 715 V900 H0 Z" fill="var(--hill-2)" />
          <path d="M0 805 C340 785 680 835 1040 795 C1260 772 1360 805 1440 800 V900 H0 Z" fill="var(--hill-3)" />
        </svg>
        <div className="gl-card is-fullscreen">
          <div className="mb-1 flex justify-center">
            <BrandLogo />
          </div>
          {body}
        </div>
      </div>
    )
  }

  if (variant === 'card') {
    return <div className={`gl-card ${className}`}>{body}</div>
  }

  return body
}
