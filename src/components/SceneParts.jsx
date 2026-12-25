// Đồi, mây và sao, dùng chung cho cảnh trang chủ (GardenScene) và cảnh thư (LetterScene).
// Màu lấy từ --hill-1..4, --cloud, --cloud-opacity, --stars-opacity, --raindrop trong index.css.
// data-play: hình phản ứng khi chạm, xem src/lib/scenePlay.js. Lớp extra là phần chỉ hiện ra lúc đó.

// Mỗi đường là một quả đồi, xếp từ xa đến gần.
// Khung vẽ 1180x392 cho iPad và laptop, 390x412 cho điện thoại.
export const WIDE_HILLS = [
  'M-540 0C-300 0-120 48 120 48S540 0 780 0S1200 48 1440 48V392H-540Z',
  'M-267 48C-72 48 73 76 268 76S608 48 803 48S1143 76 1338 76V392H-267Z',
  'M-80 208C95 208 225 180 400 180S705 208 880 208S1185 180 1360 180V392H-80Z',
  'M-470 343C-252 343-88 325 130 325S512 343 730 343S1112 325 1330 325V392H-470Z',
]
export const PHONE_HILLS = [
  'M-215 0C-115 0-40 20 60 20S235 0 335 0S510 20 610 20V412H-215Z',
  'M-110 38C-30 38 30 46 110 46S250 38 330 38S470 46 550 46V412H-110Z',
  'M-180 112C-100 112-40 120 40 120S180 112 260 112S400 120 480 120V412H-180Z',
  'M-10 196C63 196 117 188 190 188S317 196 390 196V412H-10Z',
]

// Vị trí sao tính theo phần trăm màn hình: [ngang, dọc, bán kính]. Tránh góc trái trên vì có chữ.
const STARS = [
  [86, 14, 1.3],
  [66, 3, 1.6],
  [58, 11, 2.2],
  [64, 23, 1.4],
  [68, 7, 1.6],
  [93, 18, 1.5],
  [97, 40, 2],
  [90, 49, 1.3],
  [61, 40, 1.8],
  [52, 47, 1.2],
  [28, 50, 1.7],
  [72, 51, 1.5],
  [5, 24, 1.6],
  [15, 45, 1.3],
]

export function Hills({ paths, viewBox, className }) {
  return (
    // preserveAspectRatio="none" cho đồi giãn theo màn hình, nên không bao giờ hở nền.
    <svg viewBox={viewBox} preserveAspectRatio="none" className={`absolute bottom-0 w-full ${className}`}>
      {paths.map((path, index) => (
        <path key={path} d={path} fill={`var(--hill-${index + 1})`} />
      ))}
    </svg>
  )
}

// Sao, mặc định theo vị trí của trang chủ. Chỉ hiện khi --stars-opacity khác 0.
export function Stars({ stars = STARS }) {
  return (
    <>
      <svg className="absolute size-full opacity-(--stars-opacity)">
        {stars.map(([x, y, radius]) => (
          // Thẻ svg con đặt điểm (0, 0) vào đúng chỗ của ngôi sao.
          <svg key={`${x}-${y}`} x={`${x}%`} y={`${y}%`} overflow="visible">
            <g data-play="star">
              {/* Sao quá nhỏ để chạm trúng, nên có thêm vòng tròn trong suốt. */}
              <circle r="22" fill="transparent" />
              <circle className="star-dot" r={radius} fill="var(--star)" />
              <path
                className="star-spark extra"
                d="M0 -13Q1.5 -1.5 13 0Q1.5 1.5 0 13Q-1.5 1.5 -13 0Q-1.5 -1.5 0 -13z"
                fill="var(--star)"
              />
            </g>
          </svg>
        ))}
      </svg>
      {/* Sao băng, hiện ra sau mỗi 3 lần chạm sao. */}
      <svg className="shooting-star extra absolute top-[7%] left-[82%]" width="120" height="60">
        <path d="M4 52L112 5" stroke="var(--star)" strokeWidth="3" strokeLinecap="round" opacity=".55" />
        <circle cx="5" cy="52" r="4" fill="var(--star)" />
      </svg>
    </>
  )
}

// Giọt mưa rơi từ đáy mây: [vị trí ngang, chờ bao nhiêu giây rồi mới rơi].
const DROPS = [
  [12, 0.35],
  [30, 0.75],
  [48, 0.5],
  [66, 0.95],
  [84, 0.6],
]

// className đặt vị trí và chiều rộng của đám mây.
export function Cloud({ className }) {
  return (
    <svg viewBox="-15 -20 132 71" className={`absolute overflow-visible opacity-(--cloud-opacity) ${className}`}>
      <g data-play="cloud">
        {DROPS.map(([x, delay]) => (
          <path
            key={x}
            className="raindrop extra"
            style={{ animationDelay: `${delay}s` }}
            d={`M${x} 46q5 8 0 11q-5 -3 0 -11z`}
            fill="var(--raindrop)"
          />
        ))}
        <g className="cloud-body">
          <path d="M0 50h96a20 20 0 0 0 0-40 34 34 0 0 0-64-10 25 25 0 0 0-32 50z" fill="var(--cloud)" />
        </g>
      </g>
    </svg>
  )
}
