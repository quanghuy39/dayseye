// Nền trang danh sách nhật ký: màu xanh lá và những chiếc lá chìm. Màu nằm trong index.css.

// Vị trí từng chiếc lá trong khung 1180x820: [ngang, dọc, góc xoay, độ lớn].
const LEAVES = [
  [262, 250, -25, 1.5],
  [330, 90, 40, 1.2],
  [560, 110, -60, 1.3],
  [760, 70, 25, 1.1],
  [960, 130, 70, 1.3],
  [1150, 240, -30, 1.7],
  [1130, 520, 160, 1.7],
  [1165, 800, -20, 1.9],
  [700, 830, 60, 1.4],
  [400, 830, -50, 1.5],
  [255, 560, 20, 1.8],
  [1050, 60, -15, 1],
  [870, 830, -20, 1.3],
]

export default function JournalScene() {
  return (
    <div className="scene journal-scene fixed inset-0 -z-10 bg-(--journal-back)" aria-hidden="true">
      {/* "slice" phóng hình cho kín màn hình và cắt phần thừa, nên điện thoại chỉ còn vài chiếc lá ở giữa. */}
      <svg viewBox="0 0 1180 820" preserveAspectRatio="xMidYMid slice" className="absolute size-full">
        {LEAVES.map(([x, y, angle, scale]) => (
          <g
            key={`${x}-${y}`}
            data-play="leaf"
            transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}
          >
            <g className="sunken-leaf">
              <path d="M0 0C26 -30 26 -74 0 -110C-26 -74 -26 -30 0 0z" fill="var(--journal-leaf)" />
              <path
                d="M0 0V-92M0 -30L14 -46M0 -30L-14 -46M0 -54L12 -70M0 -54L-12 -70"
                className="stroke-(--journal-back)"
                strokeWidth="2"
                fill="none"
              />
            </g>
          </g>
        ))}
      </svg>
    </div>
  )
}
