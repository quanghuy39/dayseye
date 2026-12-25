// Mặt trời (buổi tối là mặt trăng) có số ngày liên tiếp ở giữa, dùng ở trang chủ và Lịch viết.
// Số nằm trong cùng hình vẽ nên luôn đúng giữa, phóng to hay thu nhỏ đều không lệch.
// streak là null khi chưa tải được: chỉ vẽ mặt trời, không hiện số 0. className đặt vị trí và chiều rộng.

// Số càng nhiều chữ số thì chữ càng nhỏ, để không tràn ra ngoài mặt trời.
const NUMBER_SIZES = { 1: 88, 2: 88, 3: 76, 4: 60 }

export default function StreakSun({ streak, className }) {
  const hasStreak = streak !== null && streak !== undefined

  return (
    <svg viewBox="0 0 410 410" aria-hidden="true" className={`absolute ${className}`}>
      <circle cx="205" cy="205" r="205" fill="var(--halo-outer)" />
      <circle cx="205" cy="205" r="155" fill="var(--halo-inner)" />
      <circle cx="205" cy="205" r="106" fill="var(--sun)" />
      {hasStreak && (
        <g textAnchor="middle" fill="var(--color-on-brand)">
          <text x="205" y="222" fontSize={NUMBER_SIZES[String(streak).length] ?? 48} fontWeight="700">
            {streak}
          </text>
          {/* Trên điện thoại hình bị thu nhỏ nhiều nên chữ phải to hơn. */}
          <text x="205" y="254" fontWeight="600" className="text-[21px] lg:text-[17px]">
            ngày liên tiếp
          </text>
        </g>
      )}
    </svg>
  )
}
