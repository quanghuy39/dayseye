// Mặt trời (buổi tối là mặt trăng) có số ngày liên tiếp ở giữa, dùng ở trang chủ và Lịch viết.
// Số nằm trong cùng hình vẽ nên luôn đúng giữa, phóng to hay thu nhỏ đều không lệch.
// Kéo mặt trời thì sceneDrag.js dịch thẻ <g data-play>, không dịch thẻ <svg> vì className đã dùng để đặt vị trí.
// streak là null khi chưa tải được: chỉ vẽ mặt trời, không hiện số 0. className đặt vị trí và chiều rộng.

// Số càng nhiều chữ số thì chữ càng nhỏ, để không tràn ra ngoài mặt trời.
const NUMBER_SIZES = { 1: 88, 2: 88, 3: 76, 4: 60 }

// Buổi tối, khi chạm trăng: bụi sao bay ra theo 6 hướng [ngang, dọc].
const DUST = [
  [-150, -90],
  [150, -110],
  [-170, 60],
  [165, 70],
  [20, -175],
  [-40, 165],
]

export default function StreakSun({ streak, className }) {
  const hasStreak = streak !== null && streak !== undefined

  return (
    <svg viewBox="0 0 410 410" aria-hidden="true" className={`absolute overflow-visible ${className}`}>
      <g data-play="sun">
        <circle cx="205" cy="205" r="205" fill="var(--halo-outer)" />
        <circle cx="205" cy="205" r="155" fill="var(--halo-inner)" />
        {/* Hai vòng sáng lan ra khi chạm. */}
        <circle className="sun-ring extra" cx="205" cy="205" r="205" fill="none" stroke="var(--sun)" strokeWidth="10" />
        <circle
          className="sun-ring extra"
          style={{ animationDelay: '0.3s' }}
          cx="205"
          cy="205"
          r="205"
          fill="none"
          stroke="var(--sun)"
          strokeWidth="6"
        />
        {/* Ban ngày: 12 tia nắng. Buổi tối: bóng mờ lướt qua và bụi sao. index.css ẩn phần không dùng. */}
        <g className="sun-rays extra" fill="var(--sun)">
          {Array.from({ length: 12 }, (_, index) => (
            <path key={index} d="M196 88L205 52L214 88z" transform={`rotate(${index * 30} 205 205)`} />
          ))}
        </g>
        <circle className="sun-ball" cx="205" cy="205" r="106" fill="var(--sun)" />
        <clipPath id="moon-clip">
          <circle cx="205" cy="205" r="106" />
        </clipPath>
        <g clipPath="url(#moon-clip)">
          <circle className="moon-shade extra" cx="205" cy="205" r="112" fill="var(--moon-shade)" />
        </g>
        {DUST.map(([x, y], index) => (
          <path
            key={x}
            className="moon-dust extra"
            style={{ '--fly-x': `${x}px`, '--fly-y': `${y}px`, animationDelay: `${index * 0.08}s` }}
            d="M205 192Q206.5 203.5 218 205Q206.5 206.5 205 218Q203.5 206.5 192 205Q203.5 203.5 205 192z"
            fill="var(--star)"
          />
        ))}
        {/* Số vẽ sau cùng nên luôn đọc được, và nằm ngoài sun-ball nên không phồng theo mặt trời. */}
        {hasStreak && (
          <g data-pan="number" textAnchor="middle" fill="var(--color-on-brand)">
            <text x="205" y="222" fontSize={NUMBER_SIZES[String(streak).length] ?? 48} fontWeight="700">
              {streak}
            </text>
            {/* Trên điện thoại hình bị thu nhỏ nhiều nên chữ phải to hơn. */}
            <text x="205" y="254" fontWeight="600" className="text-[21px] lg:text-[17px]">
              ngày liên tiếp
            </text>
          </g>
        )}
      </g>
    </svg>
  )
}
