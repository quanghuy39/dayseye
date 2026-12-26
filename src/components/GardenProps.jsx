// Phụ kiện cây cỏ trang trí: cành lá cạnh lời chào, chậu cây ở sidebar, cỏ/nấm/sỏi/hoa dại trong khu vườn.
// Hình vẽ lấy từ docs/mau-giao-dien/giai-doan-7/hinh-ve.html. Đều là hình tĩnh, không nhận chạm, không gắn data-play.

// Cành lá cạnh lời chào ở trang chủ (chỉ hiện từ 768px).
export function LeafSprig({ className = '' }) {
  return (
    <svg
      viewBox="-28 -34 60 52"
      width="44"
      height="38"
      aria-hidden="true"
      className={`pointer-events-none hidden shrink-0 select-none md:inline-block ${className}`}
    >
      <path
        d="M-20 12Q0 6 20 -14"
        stroke="var(--prop-stem)"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path transform="translate(-10 8) rotate(-60) scale(0.8)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-1)" />
      <path transform="translate(0 3) rotate(-65) scale(0.85)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-1)" />
      <path transform="translate(10 -5) rotate(-70) scale(0.8)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-1)" />
      <path transform="translate(-4 6) rotate(20) scale(0.8)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-1)" />
      <path transform="translate(7 -1) rotate(10) scale(0.8)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-1)" />
      <path transform="translate(20 -14) rotate(-35) scale(0.8)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-1)" />
    </svg>
  )
}

// Chậu cây mặt cười ở khoảng trống cuối sidebar, phía trên tên người dùng.
export function SidebarPlant({ className = '' }) {
  return (
    <svg
      viewBox="-50 -135 100 137"
      width="86"
      height="118"
      aria-hidden="true"
      className={`pointer-events-none shrink-0 select-none ${className}`}
    >
      <path
        d="M0 -44Q-3 -78 -2 -104M0 -44Q-18 -62 -30 -84M0 -44Q18 -62 32 -80"
        stroke="var(--prop-stem)"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <path transform="translate(-2 -104) rotate(-70) scale(1.3)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path transform="translate(-2 -92) rotate(-150) scale(1.1)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path transform="translate(-1 -84) rotate(-25) scale(1.1)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path transform="translate(-1 -70) rotate(-155) scale(1.1)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path transform="translate(-30 -84) rotate(-125) scale(1.2)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path transform="translate(-20 -68) rotate(-165) scale(1)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path transform="translate(-24 -74) rotate(-60) scale(1)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path transform="translate(32 -80) rotate(-55) scale(1.2)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path transform="translate(20 -64) rotate(-10) scale(1)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path transform="translate(25 -71) rotate(-110) scale(1)" d="M0 0C2 -9 12 -13 22 -10C19 -1 9 5 0 0z" fill="var(--prop-leaf-2)" />
      <path d="M-25 -46H25L19 -3Q18 0 15 0H-15Q-18 0 -19 -3z" fill="var(--prop-pot)" />
      <rect x="-29" y="-50" width="58" height="13" rx="5" fill="var(--prop-pot-rim)" />
      <g fill="#23211d">
        <circle cx="-6" cy="-22" r="2" />
        <circle cx="6" cy="-22" r="2" />
      </g>
      <path d="M-4 -16Q0 -12 4 -16" stroke="#23211d" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function GrassTuft({ x, y, scale = 1, isNear = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        fill={isNear ? 'var(--prop-grass-near)' : 'var(--prop-grass-far)'}
        d="M-11 0Q-12 -9 -18 -14Q-7 -11 -5 0zM-5 0Q-6 -13 -3 -21Q3 -11 2 0zM1 0Q4 -10 12 -15Q8 -7 8 0z"
      />
    </g>
  )
}

export function Mushroom({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-4 0Q-3 -9 -4 -13H4Q3 -9 4 0z" fill="var(--prop-mushroom-stem)" />
      <path d="M-14 -12Q-13 -27 0 -27Q13 -27 14 -12Q0 -8 -14 -12z" fill="var(--prop-mushroom-cap)" />
      <g fill="var(--prop-mushroom-stem)">
        <circle cx="-6" cy="-18" r="2.4" />
        <circle cx="3" cy="-22" r="2.6" />
        <circle cx="8" cy="-15" r="1.9" />
      </g>
    </g>
  )
}

export function Pebbles({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="-6" cy="-4" rx="10" ry="6" fill="var(--prop-pebble-1)" />
      <ellipse cx="8" cy="-3" rx="7" ry="4.4" fill="var(--prop-pebble-2)" />
    </g>
  )
}

export function Wildflower({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g stroke="var(--prop-stem)" strokeWidth="2" fill="none">
        <path d="M-6 0Q-7 -8 -9 -14M1 0Q1 -9 3 -18M7 0Q9 -6 13 -10" />
      </g>
      <g fill="var(--prop-flower-petal)">
        <circle cx="-11.6" cy="-15" r="2.6" />
        <circle cx="-6.4" cy="-15" r="2.6" />
        <circle cx="-9" cy="-17.6" r="2.6" />
        <circle cx="-9" cy="-12.4" r="2.6" />
        <circle cx="0.4" cy="-20" r="2.6" />
        <circle cx="5.6" cy="-20" r="2.6" />
        <circle cx="3" cy="-22.6" r="2.6" />
        <circle cx="3" cy="-17.4" r="2.6" />
        <circle cx="11.4" cy="-11" r="2.6" />
        <circle cx="16.6" cy="-11" r="2.6" />
        <circle cx="14" cy="-13.6" r="2.6" />
        <circle cx="14" cy="-8.4" r="2.6" />
      </g>
      <g fill="#fdbb2e">
        <circle cx="-9" cy="-15" r="1.8" />
        <circle cx="3" cy="-20" r="1.8" />
        <circle cx="14" cy="-11" r="1.8" />
      </g>
    </g>
  )
}

// Danh sách khe đặt phụ kiện cố định (tính theo cặp ngày cùng hàng).
// WIDE: 3 hàng, khoảng 12 món. PHONE: 4 hàng, 4 món.
const WIDE_PROPS = [
  { row: 1, slot: 2, kind: 'grass', dy: -2, scale: 0.78 },
  { row: 1, slot: 4, kind: 'grass', dy: -1, scale: 0.68 },
  { row: 1, slot: 6, kind: 'flower', dy: 0, scale: 0.85 },
  { row: 2, slot: 1, kind: 'pebbles', dy: 1, scale: 0.78 },
  { row: 2, slot: 2, kind: 'grass', dy: -2, scale: 0.8 },
  { row: 2, slot: 3, kind: 'mushroom', dy: 1, scale: 0.76 },
  { row: 2, slot: 5, kind: 'mushroom', dy: 1, scale: 0.82 },
  { row: 2, slot: 7, kind: 'flower', dy: 0, scale: 0.9 },
  { row: 3, slot: 0, kind: 'pebbles', dy: 1, scale: 0.86 },
  { row: 3, slot: 2, kind: 'grass', dy: -1, scale: 0.82 },
  { row: 3, slot: 5, kind: 'grass', dy: -1, scale: 0.88 },
  { row: 3, slot: 8, kind: 'flower', dy: 0, scale: 0.92 },
]

const PHONE_PROPS = [
  { row: 1, slot: 2, kind: 'grass', dy: -1, scale: 0.56 },
  { row: 2, slot: 3, kind: 'mushroom', dy: 0, scale: 0.58 },
  { row: 3, slot: 1, kind: 'grass', dy: 0, scale: 0.62 },
  { row: 4, slot: 4, kind: 'mushroom', dy: 1, scale: 0.62 },
]

// Tính vị trí các phụ kiện để vẽ và để HomeGarden biết khe nào đã có đồ (tránh trùng chỗ chim đậu).
export function getGroundProps(days, places, isPhone) {
  if (!days || !places.length) return []
  const byRow = {}
  places.forEach((place, index) => {
    if (!byRow[place.tone]) byRow[place.tone] = []
    byRow[place.tone].push({ place, day: days[index].day })
  })

  const config = isPhone ? PHONE_PROPS : WIDE_PROPS
  const result = []
  config.forEach((item) => {
    const rowItems = byRow[item.row]
    if (!rowItems || item.slot >= rowItems.length - 1) return
    const left = rowItems[item.slot]
    const right = rowItems[item.slot + 1]
    result.push({
      key: `prop-${item.row}-${item.slot}`,
      spotKey: `sau-${left.day}`,
      kind: item.kind,
      x: (left.place.x + right.place.x) / 2,
      y: (left.place.y + right.place.y) / 2 + item.dy,
      scale: item.scale,
      isNear: item.row >= 3,
    })
  })
  return result
}

export function GardenGroundProps({ items, width, height }) {
  if (!items.length || !width || !height) return null
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full overflow-visible select-none"
    >
      {items.map((item) => {
        if (item.kind === 'grass') return <GrassTuft key={item.key} x={item.x} y={item.y} scale={item.scale} isNear={item.isNear} />
        if (item.kind === 'mushroom') return <Mushroom key={item.key} x={item.x} y={item.y} scale={item.scale} />
        if (item.kind === 'pebbles') return <Pebbles key={item.key} x={item.x} y={item.y} scale={item.scale} />
        return <Wildflower key={item.key} x={item.x} y={item.y} scale={item.scale} />
      })}
    </svg>
  )
}
