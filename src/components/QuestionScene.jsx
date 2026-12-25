// Nền trang câu hỏi mỗi ngày: màu tím và những bong bóng thoại chìm. Màu nằm trong index.css.

// Vị trí từng bong bóng trong khung 1180x820: [ngang, dọc, độ lớn, màu 1 hoặc 2].
const BUBBLES = [
  [560, -60, 1.5, 1],
  [210, 500, 2, 1],
  [900, 560, 1.9, 1],
  [1010, -30, 1.1, 2],
  [700, 640, 1.1, 2],
]

export default function QuestionScene() {
  return (
    <div className="scene question-scene fixed inset-0 -z-10 bg-(--question-back)" aria-hidden="true">
      <svg viewBox="0 0 1180 820" preserveAspectRatio="xMidYMid slice" className="absolute size-full">
        {BUBBLES.map(([x, y, scale, color]) => (
          <g key={`${x}-${y}`} data-play="bubble" transform={`translate(${x} ${y}) scale(${scale})`}>
            <path
              className="sunken-bubble"
              d="M30 0H170Q200 0 200 30V90Q200 120 170 120H80L44 154V120H30Q0 120 0 90V30Q0 0 30 0z"
              fill={`var(--question-bubble-${color})`}
            />
          </g>
        ))}
      </svg>
    </div>
  )
}
