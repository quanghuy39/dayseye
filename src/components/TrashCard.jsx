// Thẻ một bài nhật ký hoặc lá thư trong trang "Đã xóa gần đây" (mục 2.27).
// Nhật ký: hoa héo, nhạt màu và rụng cánh dần theo số ngày còn lại.
// Thư: phong bì có tem (1 hoặc 2 tem), lá phủ nhiều dần theo số ngày còn lại. Không hiện nội dung thư.
import { getDaysLeft } from '../lib/dates.js'
import Button from './Button.jsx'
import { FlowerHead, Leaf } from './Flower.jsx'
import { StampArt } from './Stamp.jsx'
import { AutumnLeaf } from './TrashScene.jsx'

const FALLEN_POSITIONS = [
  [34, 2],
  [-30, 3],
  [52, 5],
  [-48, 1],
  [18, 7],
  [-14, 6],
]
const COVER_LEAVES = [
  [-62, 2, 60],
  [58, -2, -50],
  [-30, 8, 100],
  [80, 6, 20],
  [-86, -4, -80],
]
const ENVELOPE_TILTS = [-4, 3, -2]

function WiltedFlower({ mood, daysLeft }) {
  const clamped = Math.max(0, Math.min(30, daysLeft))
  const q = (30 - clamped) / 30
  const petalColor = mood?.color ?? '#a9c95a'
  const fallenCount = Math.round(q * 6)

  return (
    <g transform="translate(0 -6)">
      <g style={{ filter: `saturate(${1 - q * 0.75}) brightness(${1 - q * 0.12})` }}>
        <g transform={`rotate(${q * 24}) scale(1.05)`}>
          {mood ? (
            <>
              <path d="M0 2C-3 -22 3 -37 0 -54" fill="none" stroke="#4d5b2a" strokeWidth="4" strokeLinecap="round" />
              <path
                d="M0 -12C-16 -12 -20 -22 -21 -28C-9 -27 -2 -22 0 -12zM0 -20C13 -20 18 -29 19 -35C8 -34 2 -30 0 -20z"
                fill="#4d5b2a"
              />
              <g transform={`translate(0 -56) rotate(${q * 58}) translate(0 -6)`}>
                <FlowerHead flower={mood.flower} color={mood.color} face={mood.face} />
              </g>
            </>
          ) : (
            <Leaf stem="#4d5b2a" color="#8fae45" />
          )}
        </g>
        {FALLEN_POSITIONS.slice(0, fallenCount).map(([cx, cy], index) => (
          <ellipse
            key={index}
            cx={cx}
            cy={cy}
            rx="6"
            ry="3"
            fill={petalColor}
            transform={`rotate(${index * 17 - 30} ${cx} 3)`}
          />
        ))}
      </g>
    </g>
  )
}

function CoveredLetter({ item, index, daysLeft }) {
  const clamped = Math.max(0, Math.min(30, daysLeft))
  const coverCount = Math.min(COVER_LEAVES.length, Math.ceil((30 - clamped) / 6))
  const twoStamps = Boolean(item.replied_at)
  const tilt = ENVELOPE_TILTS[index % ENVELOPE_TILTS.length]

  return (
    <g>
      <g transform={`rotate(${tilt}) translate(-68 -88) scale(0.5)`}>
        <rect x="5" y="9" width="272" height="176" rx="16" fill="#74443a" opacity="0.35" />
        <rect width="272" height="176" rx="16" fill={twoStamps ? '#f4e5c6' : '#fff1cf'} />
        <path
          d="M0 18Q0 0 18 0H254Q272 0 272 18L148 62Q136 66 124 62z"
          fill={twoStamps ? '#ead7b2' : '#ffe09a'}
        />
        <g transform="translate(136 58)">
          <circle r="20" fill="#74443a" />
          <circle r="16" fill="none" stroke="#a06a5c" strokeWidth="1.1" />
          <circle r="6" fill="#a06a5c" />
        </g>
        {twoStamps ? (
          <>
            <g transform="translate(118 92) scale(1.25) rotate(-4)">
              <StampArt mood={item.mood} />
            </g>
            <g transform="translate(188 90) scale(1.25) rotate(3)">
              <StampArt mood={item.reply_mood} />
            </g>
          </>
        ) : (
          <g transform="translate(192 92) scale(1.25)">
            <StampArt mood={item.mood} />
          </g>
        )}
      </g>
      {COVER_LEAVES.slice(0, coverCount).map(([lx, ly, rot], j) => (
        <AutumnLeaf key={j} x={lx} y={ly} rotate={rot} scale={0.75} tintIndex={index + j} />
      ))}
    </g>
  )
}

export default function TrashCard({
  item,
  index,
  kind,
  title,
  details,
  now,
  leaving,
  restoring,
  onRestore,
  onPurge,
}) {
  const daysLeft = getDaysLeft(item.deleted_at, now)
  const isSoon = daysLeft <= 3
  const barPercent = Math.max(0, Math.min(100, (daysLeft / 30) * 100))

  return (
    <article
      className={`trash-card flex flex-col rounded-[24px] bg-card px-4.5 pb-4.5 ${leaving ? 'trash-card-up' : ''}`}
    >
      <div className="-mx-4.5 mb-3.5 h-[142px] overflow-hidden rounded-t-[24px] bg-(--trash-pic)">
        <svg viewBox="-110 -106 220 120" className="size-full" aria-hidden="true">
          {kind === 'nhat-ky' ? (
            <>
              <path d="M-240 -2Q0 -18 240 -2V60H-240z" fill="var(--trash-g1)" />
              <WiltedFlower mood={item.mood} daysLeft={daysLeft} />
            </>
          ) : (
            <>
              <path d="M-240 -10Q0 -26 240 -10V60H-240z" fill="var(--trash-g1)" />
              <CoveredLetter item={item} index={index} daysLeft={daysLeft} />
            </>
          )}
        </svg>
      </div>

      <h3 className="line-clamp-2 text-[17px] leading-[1.35] font-semibold wrap-anywhere">{title}</h3>
      <div className="mt-1 mb-3 space-y-0.5 text-[13px] text-ink-soft">{details}</div>

      <div className="mt-auto">
        <div className="h-2 overflow-hidden rounded-full bg-(--trash-track)">
          <div
            className={`h-full rounded-full ${isSoon ? 'bg-(--trash-soon)' : 'bg-(--trash-bar)'}`}
            style={{ width: `${barPercent}%` }}
          />
        </div>
        <p className={`mt-1.5 mb-3.5 text-sm font-semibold ${isSoon ? 'text-(--trash-soon-text)' : ''}`}>
          {daysLeft > 0 ? `Còn ${daysLeft} ngày` : 'Sắp bị xóa hẳn'}
        </p>

        <div className="flex gap-2">
          <Button
            kind="main"
            onClick={onRestore}
            disabled={restoring || leaving}
            className="min-h-11 flex-1 px-2 text-sm whitespace-nowrap"
          >
            Khôi phục
          </Button>
          <Button
            onClick={onPurge}
            disabled={leaving}
            className="min-h-11 flex-1 border-[1.5px] border-ink-soft bg-transparent px-2 text-sm whitespace-nowrap text-ink"
          >
            Xóa hẳn
          </Button>
        </div>
      </div>
    </article>
  )
}
