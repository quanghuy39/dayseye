// Các hình vẽ SVG cho Khu vườn lớn: bụi hoa, ao sen, nhà kính, cây lớn, xích đu, cối xay gió, vòng nét đứt.
// Màu dùng biến CSS theo 4 cảnh (sang, trua, hoang-hon, toi) trong mục 15 của index.css.

function MiniBloom({ x, y, scale = 1, fill }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g fill={fill}>
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cy="-6" r="5.4" transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r="3.6" fill="#fff6dd" />
    </g>
  )
}

function Leaf({ x, y, rot, scale, fill }) {
  return <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill={fill} />
}

export function BushArt() {
  return (
    <>
      <path
        d="M-46 0C-58 -18 -44 -36 -28 -34C-24 -52 2 -56 10 -42C26 -52 48 -40 44 -24C58 -16 52 0 44 0z"
        fill="var(--bg-bush-dark)"
      />
      <path
        d="M-36 0C-40 -14 -26 -24 -14 -18C-6 -30 14 -28 18 -16C30 -20 38 -8 34 0z"
        fill="var(--bg-bush-light)"
      />
      <MiniBloom x={-28} y={-24} fill="#f3b8c6" />
      <MiniBloom x={-4} y={-40} scale={1.05} fill="#fdbb2e" />
      <MiniBloom x={26} y={-34} fill="#c6b5f5" />
      <MiniBloom x={4} y={-14} scale={0.95} fill="#f0957f" />
      <MiniBloom x={34} y={-12} scale={0.85} fill="#fffdf6" />
    </>
  )
}

function Lotus({ scale, fill = '#f3b8c6', light = '#f9d5de' }) {
  return (
    <g transform={`scale(${scale})`}>
      <path d="M0 0C-22 2 -34 -8 -36 -18C-24 -20 -10 -14 0 0zM0 0C22 2 34 -8 36 -18C24 -20 10 -14 0 0z" fill={fill} />
      <path d="M0 0C-18 -6 -26 -20 -22 -32C-10 -28 0 -16 0 0zM0 0C18 -6 26 -20 22 -32C10 -28 0 -16 0 0z" fill={light} />
      <path d="M0 0C-11 -12 -10 -30 0 -40C10 -30 11 -12 0 0z" fill="#fdeaf0" />
      <circle cy="-7" r="4" fill="#fdbb2e" />
    </g>
  )
}

function Pad({ scale, fill = '#6b9a3a' }) {
  return (
    <g transform={`scale(${scale})`}>
      <path d="M0 0L30 -5A31 11 0 1 0 30 4z" fill={fill} />
      <path d="M-22 0H0M-10 -7L0 0L-10 7" stroke="#fffdf6" strokeOpacity="0.28" strokeWidth="1.6" fill="none" />
    </g>
  )
}

function Reed({ scale }) {
  return (
    <g transform={`scale(${scale})`} className="sway">
      <path d="M0 0Q-3 -40 2 -72M13 0Q14 -30 20 -52" stroke="var(--bg-bush-dark)" strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <rect x="-3" y="-92" width="9" height="26" rx="4.5" fill="#8a4f3c" />
      <rect x="16" y="-70" width="8" height="22" rx="4" fill="#8a4f3c" />
      <path d="M-4 0Q-22 -20 -20 -46Q-10 -26 2 0z" fill="var(--bg-bush-light)" />
    </g>
  )
}

// Tạo 26 viên đá viền quanh ao ổn định không dùng Math.random() để khỏi nhảy khi render lại.
const POND_STONES = Array.from({ length: 26 }, (_, i) => {
  const a = (i / 26) * Math.PI * 2
  const r = ((i * 37) % 10) / 10
  return {
    i,
    x: Math.cos(a) * (175 + r * 8),
    y: Math.sin(a) * (58 + r * 4),
    rx: 17 + r * 8,
    ry: 11 + r * 4,
    fill: ['var(--bg-stone-1)', 'var(--bg-stone-2)', 'var(--bg-stone-3)'][i % 3],
  }
})

export function PondArt() {
  const back = POND_STONES.filter((s) => s.y < 0).sort((a, b) => a.y - b.y)
  const front = POND_STONES.filter((s) => s.y >= 0).sort((a, b) => a.y - b.y)
  return (
    <>
      <defs>
        <radialGradient id="big-pond-water" cx="0.5" cy="0.35" r="0.75">
          <stop offset="0" stopColor="var(--bg-pond-1)" />
          <stop offset="0.6" stopColor="var(--bg-pond-2)" />
          <stop offset="1" stopColor="var(--bg-pond-3)" />
        </radialGradient>
      </defs>
      <ellipse cy="10" rx="206" ry="74" fill="#000" opacity="0.1" />
      {back.map((s) => (
        <ellipse key={s.i} cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill={s.fill} />
      ))}
      <g transform="translate(-92 -52)">
        <path d="M-52 14C-56 -18 -36 -30 -24 -52C-12 -74 20 -74 32 -50C52 -34 56 -10 52 14z" fill="var(--bg-stone-2)" />
        <path d="M-34 14C-34 -8 -24 -14 -16 -34C-8 -50 14 -50 22 -32C36 -16 34 0 34 14z" fill="var(--bg-stone-1)" />
        <path d="M-12 -52H14L18 26H-16z" fill="var(--bg-water-fall)" />
        <path className="bg-flow" d="M-7 -50V24M2 -50V26M10 -50V24" stroke="#fff" strokeWidth="3.5" strokeDasharray="12 6" strokeLinecap="round" opacity="0.85" />
      </g>
      <ellipse rx="170" ry="55" fill="url(#big-pond-water)" />
      <ellipse cx="-90" cy="-26" rx="44" ry="12" fill="#fff" opacity="0.38" />
      <g stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.55">
        <path className="bg-glint" d="M-40 -18q14 -5 28 0" />
        <path className="bg-glint" style={{ animationDelay: '-1s' }} d="M34 -6q16 -5 32 0" />
        <path className="bg-glint" style={{ animationDelay: '-2s' }} d="M-130 6q12 -4 24 0" />
      </g>
      <g transform="translate(112 -18) scale(1.05)"><Pad scale={1} /></g>
      <g transform="translate(84 -30) scale(0.7)"><Pad scale={1} fill="#7fae45" /></g>
      <g transform="translate(118 -22)"><Lotus scale={0.72} /></g>
      <g transform="translate(-46 36) scale(0.8)"><Pad scale={1} fill="#7fae45" /></g>
      <g transform="translate(-44 33)"><Lotus scale={0.5} fill="#c6b5f5" light="#ddd3fa" /></g>
      {front.map((s) => (
        <ellipse key={s.i} cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill={s.fill} />
      ))}
      <g transform="translate(176 8)"><Reed scale={1} /></g>
      <g transform="translate(-186 18)"><Reed scale={0.86} /></g>
      <g transform="translate(34 64)">
        <path d="M-30 -34L-46 34H46L30 -34z" fill="var(--bg-wood)" />
        <path d="M-34 -18H34M-38 -1H38M-42 16H42" stroke="var(--bg-wood-dark)" strokeWidth="3" />
        <path d="M-30 -48V-26M30 -48V-26" stroke="#74443a" strokeWidth="8" strokeLinecap="round" />
      </g>
    </>
  )
}

export function GreenhouseItemArt({ isNight, lampOn = true }) {
  const plant = (x, h, fill) => (
    <g key={x}>
      <path d={`M${x} 0V${-h}`} stroke="#3f6826" strokeWidth="3" />
      <Leaf x={x} y={-h * 0.4} rot={-20} scale={0.9} fill="#6b9a3a" />
      <Leaf x={x} y={-h * 0.4} rot={-160} scale={0.9} fill="#6b9a3a" />
      <MiniBloom x={x} y={-h} scale={1.25} fill={fill} />
    </g>
  )
  const glassMid = isNight ? (lampOn ? '#ffdf9a' : '#5c7488') : 'var(--bg-glass-1)'
  const glassEnd = isNight ? (lampOn ? '#f5b95a' : '#3f566b') : 'var(--bg-glass-2)'
  return (
    <>
      <defs>
        <linearGradient id="big-house-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={isNight ? (lampOn ? 0.72 : 0.22) : 0.92} />
          <stop offset="0.55" stopColor={glassMid} stopOpacity={isNight ? 0.94 : 0.8} />
          <stop offset="1" stopColor={glassEnd} stopOpacity="0.9" />
        </linearGradient>
        {isNight && lampOn && (
          <radialGradient id="big-house-glow">
            <stop offset="0" stopColor="#ffd98a" stopOpacity="0.48" />
            <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>
      {isNight && lampOn && <ellipse cy="-90" rx="260" ry="190" fill="url(#big-house-glow)" />}
      <ellipse cy="4" rx="172" ry="15" fill="#000" opacity="0.12" />
      <path d="M-152 0V-88Q-150 -128 -66 -136V0zM152 0V-88Q150 -128 66 -136V0z" fill="url(#big-house-glass)" />
      <path d="M-70 0V-128C-70 -190 -30 -214 0 -220C30 -214 70 -190 70 -128V0z" fill="url(#big-house-glass)" />
      {plant(-132, 44, '#f3b8c6')}
      {plant(-110, 66, '#fdbb2e')}
      {plant(-88, 48, '#c6b5f5')}
      {plant(132, 50, '#8fb6ea')}
      {plant(108, 70, '#f0957f')}
      {plant(86, 46, '#fdbb2e')}
      <path d="M0 -218V-176" stroke="#74443a" strokeWidth="2.5" />
      <path d="M-15 -162Q0 -188 15 -162z" fill="#74443a" />
      <circle cy="-159" r="6" fill={lampOn ? '#ffe9a8' : '#a59c88'} />
      {lampOn && !isNight && <circle cy="-159" r="13" fill="#ffe9a8" opacity="0.45" />}
      <g fill="none" stroke="var(--bg-frame)" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-152 0V-88Q-150 -128 -66 -136M152 0V-88Q150 -128 66 -136M-124 0V-117M-96 0V-130M124 0V-117M96 0V-130M-152 -78H-70M152 -78H70" strokeWidth="5" />
        <path d="M-70 0V-128C-70 -190 -30 -214 0 -220C30 -214 70 -190 70 -128V0M-70 -124H70M-36 -124C-36 -170 -18 -204 0 -220M36 -124C36 -170 18 -204 0 -220" />
      </g>
      <path d="M-34 0V-74Q-34 -104 0 -106Q34 -104 34 -74V0z" fill={isNight ? '#4d8f84' : '#8fc7bd'} />
      <path d="M-27 -8V-72Q-26 -96 -4 -98V-8zM27 -8V-72Q26 -96 4 -98V-8z" fill={glassMid} />
      <path d="M-9 -46V-38M9 -46V-38" stroke="#74443a" strokeWidth="4" strokeLinecap="round" />
      <path d="M-44 0H44L54 12H-54z" fill="var(--bg-stone-1)" />
      <path d="M-164 0H-44M44 0H164" stroke="var(--bg-stone-2)" strokeWidth="9" strokeLinecap="round" />
      <path d="M0 -220V-238" stroke="var(--bg-frame)" strokeWidth="5" />
      <MiniBloom x={0} y={-246} scale={1.5} fill="#fdbb2e" />
      <g transform="translate(-62 6) scale(0.6)"><BushArt /></g>
      <g transform="translate(64 6) scale(0.55)"><BushArt /></g>
    </>
  )
}

// Nhà kính đang xây, để lối đi luôn dẫn tới một chỗ có ý nghĩa khi chưa đủ 60 ngày.
// step 1: mới đóng cọc và chở vật liệu tới. step 2: dựng xong khung. step 3: đã lắp cửa và một phần kính.
export function GreenhouseSiteArt({ step, days, isNight }) {
  const glass = isNight ? '#5c7488' : 'var(--bg-glass-1)' // chưa có đèn nên buổi tối kính không sáng
  return (
    <>
      <ellipse cy="4" rx="176" ry="24" fill="#a9774f" opacity="0.55" />
      <ellipse cy="2" rx="150" ry="17" fill="#8a5a3e" opacity="0.55" />
      {step === 1 && (
        <>
          {/* Cọc và dây căng đánh dấu nền nhà */}
          <path d="M-140 -22L-70 -30H70L140 -22M-140 -22L-150 -4M140 -22L150 -4" stroke="#fff3d6" strokeWidth="2.5" fill="none" />
          <path d="M-150 8V-22M-70 -14V-40M70 -14V-40M150 8V-22" stroke="#d6a15f" strokeWidth="8" strokeLinecap="round" />
          <path d="M-54 6H54" stroke="var(--bg-stone-2)" strokeWidth="9" strokeLinecap="round" />
        </>
      )}
      {step >= 2 && (
        <>
          <path d="M-164 0H164" stroke="var(--bg-stone-2)" strokeWidth="9" strokeLinecap="round" />
          {step === 3 && (
            <>
              <path d="M-152 0V-88Q-150 -128 -66 -136V0z" fill={glass} opacity="0.75" />
              <path d="M-70 0V-124H-36V0zM36 0V-124H70V0z" fill={glass} opacity="0.75" />
              <path d="M-34 0V-74Q-34 -104 0 -106Q34 -104 34 -74V0z" fill={isNight ? '#4d8f84' : '#8fc7bd'} />
              <path d="M-27 -8V-72Q-26 -96 -4 -98V-8zM27 -8V-72Q26 -96 4 -98V-8z" fill={isNight ? '#3f566b' : 'var(--bg-glass-2)'} />
            </>
          )}
          <g fill="none" stroke="var(--bg-frame)" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M-152 0V-88Q-150 -128 -66 -136M-124 0V-117M-96 0V-130M-152 -78H-70" strokeWidth="5" />
            <path d="M-70 0V-128C-70 -190 -30 -214 0 -220C30 -214 70 -190 70 -128V0M-70 -124H70" />
            {step === 3 ? (
              <path d="M152 0V-88Q150 -128 66 -136M124 0V-117M96 0V-130M152 -78H70M-36 -124C-36 -170 -18 -204 0 -220M36 -124C36 -170 18 -204 0 -220" strokeWidth="5" />
            ) : (
              <path d="M152 0V-88M124 0V-60M96 0V-84M152 -78H70" strokeWidth="5" />
            )}
          </g>
          {/* Thang dựa vào khung */}
          <path d="M40 4L62 -146M62 4L82 -142" stroke="#b9813f" strokeWidth="5" strokeLinecap="round" />
          <path d="M43 -14H64M47 -38H67M50 -62H70M54 -86H74M57 -110H77" stroke="#b9813f" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {/* Đống gỗ bên trái */}
      <g transform={`translate(${step === 1 ? -78 : -112} 20)`}>
        <path d="M-44 0H40M-38 -9H46M-30 -18H34" stroke="#d6a15f" strokeWidth="9" strokeLinecap="round" />
        <circle cx="40" r="4" fill="#b9813f" />
        <circle cx="46" cy="-9" r="4" fill="#b9813f" />
        <circle cx="34" cy="-18" r="4" fill="#b9813f" />
      </g>
      {/* Mấy tấm kính chờ lắp, hoặc chồng gạch lúc mới làm */}
      {step === 1 ? (
        <g transform="translate(104 20)" fill="#c9775a" stroke="#a65a42" strokeWidth="2">
          <path d="M-32 -12H-8V0H-32zM-6 -12H18V0H-6zM20 -12H44V0H20zM-20 -24H4V-12H-20zM6 -24H30V-12H6zM-6 -36H18V-24H-6z" />
        </g>
      ) : (
        <g transform="translate(122 20)" fill={glass} stroke="var(--bg-frame)" strokeWidth="4" strokeLinejoin="round">
          <path d="M-22 0L-8 -56H34L20 0z" opacity="0.9" />
          <path d="M-6 4L8 -50H48L36 4z" opacity="0.9" />
        </g>
      )}
      {/* Biển gỗ ghi mốc */}
      <g transform="translate(0 30)">
        <path d="M0 0V-34" stroke="#74443a" strokeWidth="7" strokeLinecap="round" />
        <rect x="-46" y="-62" width="92" height="34" rx="8" fill="#8a5130" />
        <rect x="-42" y="-58" width="84" height="26" rx="6" fill="#b9784a" />
        <text y="-39" textAnchor="middle" fontSize="17" fontWeight="700" fill="#fff8e6">
          {days} ngày
        </text>
      </g>
    </>
  )
}

export function TreeArt() {
  return (
    <>
      <path d="M-16 0Q-8 -50 -12 -104L-46 -138L-36 -146L-6 -120L2 -160H14L14 -118L58 -146L64 -138L22 -98Q18 -44 26 0z" fill="#8a5a3e" />
      <g fill="var(--bg-tree-dark)">
        <circle cx="-52" cy="-166" r="42" />
        <circle cx="60" cy="-168" r="44" />
        <circle cx="2" cy="-206" r="56" />
      </g>
      <g fill="var(--bg-tree-light)">
        <circle cx="-34" cy="-180" r="30" />
        <circle cx="36" cy="-196" r="34" />
        <circle cx="-2" cy="-226" r="28" />
      </g>
      <g fill="#d9745d">
        <circle cx="-62" cy="-156" r="6" />
        <circle cx="20" cy="-172" r="6" />
        <circle cx="72" cy="-186" r="6" />
        <circle cx="-14" cy="-214" r="6" />
      </g>
    </>
  )
}

export function SwingArt() {
  return (
    <>
      <g transform="translate(-17 0)">
        <path data-rope="" d="M0 0V92" stroke="#74443a" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g transform="translate(17 0)">
        <path data-rope="" d="M0 0V92" stroke="#74443a" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M17 -5V0" stroke="#74443a" strokeWidth="3" />
      <circle cx="-17" r="3.4" fill="#5b352d" />
      <circle cx="17" r="3.4" fill="#5b352d" />
      <g data-seat="">
        <rect x="-34" y="0" width="68" height="106" fill="transparent" />
        <rect x="-26" y="90" width="52" height="9" rx="4.5" fill="var(--bg-wood)" />
      </g>
    </>
  )
}

export function MillArt() {
  return (
    <>
      <path d="M-26 0L-17 -96H17L26 0z" fill="var(--bg-mill)" />
      <path d="M-20 -94Q0 -126 20 -94z" fill="#d9745d" />
      <path d="M-8 0V-22Q0 -32 8 -22V0z" fill="#74443a" />
      <circle cy="-58" r="7" fill="var(--bg-pond-1)" />
      <g transform="translate(0 -98)">
        <g data-mill-blades="">
          <circle r="64" fill="transparent" />
          {[0, 90, 180, 270].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M0 0V-62" stroke="#74443a" strokeWidth="4" />
              <path d="M2 -14H18V-62H2z" fill="#fffdf6" stroke="#dcc9a0" strokeWidth="2" />
            </g>
          ))}
        </g>
        <circle r="6" fill="#74443a" />
      </g>
    </>
  )
}

export function SpotPlaceholder({ x, y, r, days }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden="true">
      <ellipse
        rx={r}
        ry={r * 0.27}
        fill="var(--card)"
        fillOpacity="0.22"
        stroke="#fffdf6"
        strokeWidth="2.5"
        strokeDasharray="7 7"
      />
      <rect x="-42" y="-14" width="84" height="28" rx="14" fill="var(--card)" fillOpacity="0.92" />
      <text y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink)">
        {days} ngày
      </text>
    </g>
  )
}
