// Hình bông hoa/cây lá và hũ thủy tinh đựng giấy gấp cho trang Kỷ niệm (mục 2.24).
import { FlowerIcon } from './Flower.jsx'

const PAPER_COLORS = ['#fdbb2e', '#c6b5f5', '#f6ebcf', '#8fb6ea', '#f0957f', '#c9db6a', '#f3b8c6', '#7cc4b4']

function seededRandom(seed) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Vẽ cố định tối đa 52 tờ giấy gấp trong hũ (không đổi mỗi lần vẽ lại).
function buildJarPapers(count) {
  const rand = seededRandom(11)
  const per = 7
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / per)
    return {
      i,
      x: Math.round(-96 + (i % per) * 32 + rand() * 12 + (row % 2 ? 9 : -4)),
      y: Math.round(-20 - row * 25 - rand() * 7),
      rot: Math.round(rand() * 70 - 35),
      color: PAPER_COLORS[Math.floor(rand() * PAPER_COLORS.length)],
      type: i % 4,
    }
  })
}

const FULL_JAR_PAPERS = buildJarPapers(52)

export function MemoryFlower({ mood, size = 44 }) {
  if (!mood) {
    return (
      <svg viewBox="-28 -58 56 60" width={size} height={size} aria-hidden="true" className="shrink-0">
        <path d="M0 0V-50" stroke="#6e9a3a" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M0 -6C-18 -6 -22 -18 -23 -25C-10 -24 -2 -18 0 -6zM0 -20C16 -20 21 -31 22 -38C9 -36 2 -32 0 -20zM0 -34C-12 -35 -15 -44 -15 -50C-6 -49 0 -44 0 -34z"
          fill="#9dbf4e"
        />
      </svg>
    )
  }
  return <FlowerIcon flower={mood.flower} color={mood.color} face={mood.face} size={size} />
}

function JarPaperBits({ count }) {
  const items = FULL_JAR_PAPERS.slice(0, Math.min(52, Math.max(0, count)))
  return items.map((p) => (
    <g key={p.i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
      {p.type === 0 && (
        <>
          <rect x="-17" y="-11" width="34" height="22" rx="2" fill={p.color} />
          <path d="M-17 -11L0 3L17 -11z" fill="#fff" opacity="0.45" />
          <circle cy="2" r="3.4" fill="#74443a" />
        </>
      )}
      {p.type === 1 && (
        <>
          <path d="M0 -17L5 -6L17 -5L8 3L11 15L0 8L-11 15L-8 3L-17 -5L-5 -6z" fill={p.color} />
          <path d="M0 -17L0 8L-11 15L-8 3L-17 -5L-5 -6z" fill="#fff" opacity="0.28" />
        </>
      )}
      {p.type === 2 && (
        <>
          <rect x="-19" y="-7" width="38" height="14" rx="7" fill={p.color} />
          <ellipse cx="17" rx="3" ry="6" fill="#fff" opacity="0.6" />
          <path d="M-3 -8V8M2 -8V8" stroke="#a5301f" strokeWidth="3" />
        </>
      )}
      {p.type === 3 && (
        <>
          <path d="M-15 -13H9L16 -5V13H-15z" fill={p.color} />
          <path d="M9 -13V-5H16z" fill="#fff" opacity="0.6" />
          <path d="M-9 -4H4M-9 2H9M-9 8H6" stroke="#23211d" strokeWidth="1.6" opacity="0.35" />
        </>
      )}
    </g>
  ))
}

export default function MemoriesJar({ isOpen, isJigging, paperCount, remaining, onPull }) {
  return (
    <button
      type="button"
      onClick={onPull}
      aria-label={isOpen ? 'Chạm vào hũ để rút một tờ kỷ niệm' : `Hũ chưa mở, viết thêm ${remaining} ngày nữa`}
      className={`memo-jar block w-full cursor-pointer ${isJigging ? 'is-jig' : ''} ${!isOpen ? 'is-locked' : ''}`}
    >
      <svg viewBox="-150 -330 300 340" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="mx-auto h-[330px] w-full overflow-visible lg:h-[min(56vh,430px)]">
        <ellipse cy="0" rx="128" ry="11" fill="rgb(0 0 0 / 0.14)" />
        <g className="memo-jar-body">
          <path
            d="M-122 -14Q-128 -200 -116 -232Q-106 -258 -84 -268H84Q106 -258 116 -232Q128 -200 122 -14Q120 0 100 0H-100Q-120 0 -122 -14z"
            fill="var(--memo-glass)"
          />
          <clipPath id="memo-jar-clip">
            <path d="M-117 -14Q-122 -200 -111 -232H111Q122 -200 117 -14Q115 -4 100 -4H-100Q-115 -4 -117 -14z" />
          </clipPath>
          <g clipPath="url(#memo-jar-clip)">
            <JarPaperBits count={paperCount ?? 0} />
          </g>
          <path
            d="M-122 -14Q-128 -200 -116 -232Q-106 -258 -84 -268H84Q106 -258 116 -232Q128 -200 122 -14Q120 0 100 0H-100Q-120 0 -122 -14z"
            fill="none"
            stroke="var(--memo-gl)"
            strokeWidth="6"
          />
          <path d="M-103 -214Q-110 -130 -105 -60" stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none" opacity="0.6" />
          <path d="M-92 -272H92" stroke="#c98a3c" strokeWidth="7" strokeLinecap="round" />
          <path d="M-4 -270C-34 -292 -44 -262 -4 -266C36 -262 34 -292 -4 -270zM-6 -266L-22 -238M0 -266L14 -238" fill="#e5836c" stroke="#e5836c" strokeWidth="4" strokeLinejoin="round" />
          <g className="memo-lid">
            <path d="M-84 -278V-306Q-84 -316 -72 -316H72Q84 -316 84 -306V-278z" fill="#c4915d" />
            <path d="M-84 -290H84" stroke="#a8743f" strokeWidth="3" />
            <g fill="#a8743f">
              <circle cx="-50" cy="-302" r="3" />
              <circle cx="-12" cy="-300" r="2.4" />
              <circle cx="34" cy="-304" r="3" />
              <circle cx="62" cy="-299" r="2.4" />
            </g>
          </g>
        </g>
      </svg>
    </button>
  )
}
