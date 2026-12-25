// Cảnh nền trang chủ: trời, mặt trời hoặc trăng, mây, sao và 4 lớp đồi.
// File này chỉ vẽ hình. Màu, mây hay sao do data-scene trong index.css quyết định.

// Mỗi đường là một quả đồi, xếp từ xa đến gần.
// Khung vẽ 1180x392 cho iPad và laptop, 390x412 cho điện thoại.
const WIDE_HILLS = [
  'M-540 0C-300 0-120 48 120 48S540 0 780 0S1200 48 1440 48V392H-540Z',
  'M-267 48C-72 48 73 76 268 76S608 48 803 48S1143 76 1338 76V392H-267Z',
  'M-80 208C95 208 225 180 400 180S705 208 880 208S1185 180 1360 180V392H-80Z',
  'M-470 343C-252 343-88 325 130 325S512 343 730 343S1112 325 1330 325V392H-470Z',
]
const PHONE_HILLS = [
  'M-215 0C-115 0-40 20 60 20S235 0 335 0S510 20 610 20V412H-215Z',
  'M-110 38C-30 38 30 46 110 46S250 38 330 38S470 46 550 46V412H-110Z',
  'M-180 112C-100 112-40 120 40 120S180 112 260 112S400 120 480 120V412H-180Z',
  'M-10 196C63 196 117 188 190 188S317 196 390 196V412H-10Z',
]

// Vị trí sao tính theo phần trăm màn hình: [ngang, dọc, bán kính]. Tránh góc trái trên vì có chữ.
const STARS = [
  [86, 14, 1.3], [66, 3, 1.6], [58, 11, 2.2], [64, 23, 1.4], [68, 7, 1.6],
  [93, 18, 1.5], [97, 40, 2], [90, 49, 1.3], [61, 40, 1.8], [52, 47, 1.2],
  [28, 50, 1.7], [72, 51, 1.5], [5, 24, 1.6], [15, 45, 1.3],
]

function Hills({ paths, viewBox, className }) {
  return (
    // preserveAspectRatio="none" cho đồi giãn theo màn hình, nên không bao giờ hở nền.
    <svg viewBox={viewBox} preserveAspectRatio="none" className={`absolute bottom-0 w-full ${className}`}>
      {paths.map((path, index) => (
        <path key={path} d={path} fill={`var(--hill-${index + 1})`} />
      ))}
    </svg>
  )
}

export default function GardenScene() {
  return (
    <div className="scene fixed inset-0 overflow-hidden bg-(--sky)" aria-hidden="true">
      <svg className="absolute size-full opacity-(--stars-opacity)">
        {STARS.map(([x, y, radius]) => (
          <circle key={`${x}-${y}`} cx={`${x}%`} cy={`${y}%`} r={radius} fill="#fbefc9" />
        ))}
      </svg>

      {/* Mặt trời là hình riêng, không giãn cùng đồi nên luôn tròn. */}
      <svg
        viewBox="0 0 410 410"
        className="absolute top-[43.6%] -right-9 w-58 -translate-y-1/2 md:top-[45.8%] md:right-0.5 md:w-[min(356px,50vh)] lg:top-(--sun-top) lg:right-4 lg:w-[min(410px,50vh)]"
      >
        <circle cx="205" cy="205" r="205" fill="var(--halo-outer)" />
        <circle cx="205" cy="205" r="155" fill="var(--halo-inner)" />
        <circle cx="205" cy="205" r="106" fill="var(--sun)" />
      </svg>

      <svg
        viewBox="-15 -20 132 71"
        className="absolute top-10 right-28 hidden w-33 opacity-(--cloud-opacity) md:block lg:right-91"
      >
        <path d="M0 50h96a20 20 0 0 0 0-40 34 34 0 0 0-64-10 25 25 0 0 0-32 50z" fill="var(--cloud)" />
      </svg>

      <Hills paths={PHONE_HILLS} viewBox="0 0 390 412" className="h-[48.8%] md:hidden" />
      <Hills
        paths={WIDE_HILLS}
        viewBox="0 0 1180 392"
        className="hidden md:block md:h-[41.3%] lg:h-[47.8%] xl:h-[43.6%]"
      />
    </div>
  )
}
