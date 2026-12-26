// Đồi, mây và sao, dùng chung cho cảnh trang chủ (GardenScene) và cảnh thư (LetterScene).
// Màu lấy từ --hill-1..4, --cloud, --cloud-opacity, --stars-opacity trong index.css.
// data-play: hình phản ứng khi chạm, xem src/lib/scenePlay.js. Lớp extra là phần chỉ hiện ra lúc đó.

import { PHONE_HILLS, WIDE_HILLS } from '../lib/hillPaths.js'

// Re-export để các file cũ import từ SceneParts.jsx vẫn chạy nguyên vẹn.
export { PHONE_HILLS, WIDE_HILLS }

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

// Các cục mây nhỏ tỏa ra khi chạm: [bay ngang, bay dọc, độ lớn, chờ bao nhiêu giây, có phải màu kẹo bông không].
const PUFFS = [
  [-104, -2, 0.62, 0, false],
  [-62, -40, 0.4, 0.18, true],
  [-34, -76, 0.66, 0.06, false],
  [20, -62, 0.42, 0.26, true],
  [58, -66, 0.56, 0.1, false],
  [84, -22, 0.4, 0.32, false],
  [110, 14, 0.6, 0.04, true],
  [62, 48, 0.5, 0.22, false],
  [22, 72, 0.42, 0.14, false],
  [-18, 54, 0.62, 0.08, true],
  [-78, 42, 0.5, 0.28, false],
]

function Puff({ x, y, scale, delay, isCandy }) {
  // Chia cho scale vì đường bay nằm bên trong hình đã thu nhỏ.
  const style = { '--fly-x': `${x / scale}px`, '--fly-y': `${y / scale}px`, animationDelay: `${delay}s` }
  return (
    <g transform={`translate(50 20) scale(${scale})`}>
      <g className="puff extra" style={style} fill={isCandy ? 'var(--candy)' : 'var(--puff, var(--cloud))'}>
        {/* Viền mờ cho cục mây trông mềm. */}
        <g opacity=".4">
          <circle cx="-9" cy="3" r="13" />
          <circle cx="9" cy="4" r="13" />
          <circle cy="-6" r="14" />
        </g>
        <circle cx="-9" cy="3" r="9" />
        <circle cx="9" cy="4" r="9" />
        <circle cy="-6" r="10" />
        <circle cy="6" r="9" />
      </g>
    </g>
  )
}

// className đặt vị trí và chiều rộng của đám mây. Kéo mây thì sceneDrag.js dịch thẻ <g data-play>.
export function Cloud({ className }) {
  return (
    <svg viewBox="-15 -20 132 71" className={`absolute overflow-visible opacity-(--cloud-opacity) ${className}`}>
      <g data-play="cloud">
        {PUFFS.map(([x, y, scale, delay, isCandy]) => (
          <Puff key={x} x={x} y={y} scale={scale} delay={delay} isCandy={isCandy} />
        ))}
        <g className="cloud-body">
          <path d="M0 50h96a20 20 0 0 0 0-40 34 34 0 0 0-64-10 25 25 0 0 0-32 50z" fill="var(--cloud)" />
        </g>
      </g>
    </svg>
  )
}
