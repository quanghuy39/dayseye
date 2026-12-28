// Khung chung của trang đăng nhập và đăng ký: tranh khu vườn và phần nội dung.
// Từ 1024px tranh nằm bên trái, màn hình hẹp hơn thì tranh nằm trên.
import BrandLogo from './BrandLogo.jsx'
import Flower from './Flower.jsx'

// Vị trí từng bông: x, y là gốc cây. Hàng sau xếp trước để hàng trước đè lên.
const FLOWERS = [
  { x: 70, y: 619, scale: 0.9, flower: 'cuc', color: '#fdbb2e', face: 'cuoi' },
  { x: 190, y: 601, scale: 0.9, flower: 'mai', color: '#c6b5f5', face: 'nhe' },
  { x: 430, y: 612, scale: 0.9, flower: 'sen', color: '#8fb6ea', face: 'buon' },
  { x: 110, y: 713, scale: 1.25, flower: 'cam', color: '#f6ebcf', face: 'thang' },
  { x: 260, y: 725, scale: 1.25, flower: 'cuc', color: '#fdbb2e', face: 'cuoi' },
  { x: 410, y: 736, scale: 1.25, flower: 'sao', color: '#f0957f', face: 'lo' },
]

// Mặt trời, buổi tối là mặt trăng: tâm (x, y), rồi bán kính của mặt trời, quầng trong, quầng ngoài.
const SMALL_SUN = { x: 350, y: 400, radius: 100, inner: 155, outer: 210 }
// Tranh bên trái: mặt trời khuất một phần sau đồi và mép phải, để cửa sổ thấp cũng không đè lên chữ.
const BIG_SUN = { x: 510, y: 450, radius: 160, inner: 221, outer: 280 }

// "slice" phóng tranh cho kín khung và cắt phần thừa phía trên, nên không bị méo.
// Đồi vẽ tới x = 540, quá mép tranh (520) một chút, để mép phải không lộ vệt sáng.
function GardenArt({ viewBox, sun, className }) {
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={`scene absolute bottom-0 w-full ${className}`}
    >
      <circle cx={sun.x} cy={sun.y} r={sun.outer} fill="var(--halo-outer)" />
      <circle cx={sun.x} cy={sun.y} r={sun.inner} fill="var(--halo-inner)" />
      <circle cx={sun.x} cy={sun.y} r={sun.radius} fill="var(--sun)" />
      <path d="M0 520C50 532 95 540 140 540C240 540 320 500 420 500C455 500 490 504 520 510H540V820H0z" fill="var(--hill-1)" />
      <path d="M0 624C90 620 170 594 270 594C360 594 430 616 520 623H540V820H0z" fill="var(--hill-2)" />
      <path d="M0 711C30 708 60 708 80 708C190 708 310 732 420 732C455 732 490 730 520 728H540V820H0z" fill="var(--hill-3)" />
      {FLOWERS.map(({ x, y, scale, ...flower }, index) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          {/* Độ trễ khác nhau để các bông không đung đưa cùng nhịp. */}
          <g className="sway" style={{ animationDelay: `${index * -0.9}s` }}>
            <Flower {...flower} stem="var(--stem)" />
          </g>
        </g>
      ))}
    </svg>
  )
}

export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      {/* 47vw: khung cao dần theo chiều rộng, nếu không thì hoa hàng sau bị cắt phần đầu khi rộng gần 1024px. */}
      <div className="relative h-50 shrink-0 overflow-hidden bg-(--sky) md:h-[max(380px,47vw)] lg:sticky lg:top-0 lg:h-dvh lg:w-[44%]">
        <GardenArt viewBox="0 420 520 330" sun={SMALL_SUN} className="h-full lg:hidden" />
        {/* Không đặt chiều cao: tranh cao theo chiều rộng nên hoa hai bên không bị cắt, phía trên là màu trời. */}
        <GardenArt viewBox="0 0 520 820" sun={BIG_SUN} className="hidden lg:block" />
        <p className="relative hidden max-w-121 px-13 pt-14 text-[38px] leading-[1.3] font-semibold lg:block">
          Một chỗ riêng để viết mỗi ngày
        </p>
      </div>
      <main className="flex flex-1 justify-center px-5 pt-7 pb-[calc(28px+env(safe-area-inset-bottom))] md:items-center">
        <div className="w-full max-w-100">
          <div className="mb-5 flex items-center gap-2.5">
            <BrandLogo />
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
