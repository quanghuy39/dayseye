// Hình vẽ Bình tưới hòa hôi và Chậu mầm của ngày đã cứu (mục 2.26). Gốc đặt ở (0, 0).

// Mặt cười dùng chung trên bình tưới và chậu mầm.
function CanFace() {
  return (
    <>
      <g fill="#5b2c1c">
        <circle cx="-8" cy="-20" r="2.3" />
        <circle cx="8" cy="-20" r="2.3" />
      </g>
      <path d="M-5 -14.5q5 5 10 0" stroke="#5b2c1c" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="-15" cy="-15" r="3" fill="#f3b8c6" />
      <circle cx="15" cy="-15" r="3" fill="#f3b8c6" />
    </>
  )
}

// Giọt nước màu xanh biển dùng ở vòi bình và cạnh chậu mầm.
export function WaterDrop({ x = 0, y = 0, scale = 1, className = '' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className={className}>
      <path d="M0 -8C5 -2 6 1 5 4C3.5 8 -3.5 8 -5 4C-6 1 -5 -2 0 -8z" fill="#5fb9e6" />
    </g>
  )
}

// Bình đất nung có mặt cười. Ẩn ba giọt nước ở vòi khi đang rót.
export function StreakCanArt({ pouring = false }) {
  return (
    <>
      <path d="M-14 -14L-36 -46" stroke="#bf5b46" strokeWidth="10" strokeLinecap="round" />
      <path d="M-46 -43L-29 -54" stroke="#ea8b72" strokeWidth="9" strokeLinecap="round" />
      <path d="M34 -40C54 -42 54 -10 33 -11" stroke="#bf5b46" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M-14 -46Q10 -74 34 -46" stroke="#bf5b46" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M-18 -44Q-22 -14 -17 -4Q-15 0 -10 0H30Q35 0 37 -4Q42 -14 38 -44z" fill="#d9745d" />
      <path d="M26 0H30Q35 0 37 -4Q42 -14 38 -44H29Q34 -14 26 0z" fill="#bf5b46" />
      <rect x="-22" y="-50" width="64" height="10" rx="5" fill="#ea8b72" />
      <g transform="translate(9 -2)">
        <CanFace />
      </g>
      {!pouring && (
        <>
          <WaterDrop x={-46} y={-26} />
          <WaterDrop x={-37} y={-14} scale={0.75} />
          <WaterDrop x={-48} y={-8} scale={0.6} />
        </>
      )}
    </>
  )
}

export function StreakCanSvg({ pouring = false, className = '' }) {
  return (
    <svg viewBox="-52 -84 104 88" className={className} aria-hidden="true">
      <StreakCanArt pouring={pouring} />
    </svg>
  )
}

// Chậu nhỏ có mầm của ngày đã cứu bằng Bình tưới hòa hôi.
export function SavedPot({ stem = 'var(--garden-stem)' }) {
  return (
    <>
      <g transform="scale(.62)">
        <path d="M-33 -38Q-31 -10 -22 -2Q-20 0 -16 0H16Q20 0 22 -2Q31 -10 33 -38z" fill="#d9745d" />
        <path d="M14 0H16Q20 0 22 -2Q31 -10 33 -38H22Q22 -12 14 0z" fill="#bf5b46" />
        <rect x="-38" y="-46" width="76" height="12" rx="6" fill="#ea8b72" />
        <CanFace />
      </g>
      <path d="M0 -28V-46" stroke={stem} strokeWidth="4" strokeLinecap="round" />
      <path
        d="M0 -42C-14 -42 -18 -51 -19 -57C-8 -56 -1 -51 0 -42zM0 -42C14 -42 18 -51 19 -57C8 -56 1 -51 0 -42z"
        fill="#a9cf5a"
      />
      <WaterDrop x={15} y={-66} scale={0.75} />
    </>
  )
}
