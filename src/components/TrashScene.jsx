// Cảnh nền vườn mùa thu cho trang "Đã xóa gần đây" (mục 2.27):
// 3 lớp đồi, cây lá vàng mặt cười, giỏ mây, lá rụng và lá rơi.
// Chỉ để trang trí: không nhận chạm, phím Tab bỏ qua, không che nút.
import { useEffect, useState } from 'react'

const LEAF_PATH = 'M0 0C-12 -8 -11 -24 0 -33C11 -24 12 -8 0 0z'
const TINT = ['#d9745d', '#fdbb2e', '#c9573a', '#e8963a']

export function AutumnLeaf({ x, y, rotate = 0, scale = 1, tintIndex = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} fill={TINT[tintIndex % TINT.length]}>
      <path d={LEAF_PATH} />
      <path d="M0 5V-24" stroke="#74443a" strokeWidth="1.6" />
    </g>
  )
}

const CROWN = [
  [124, -300, 54, '#fdbb2e'],
  [-122, -296, 56, '#c9573a'],
  [56, -352, 68, '#d9745d'],
  [-52, -350, 70, '#fdbb2e'],
  [-84, -246, 74, '#d9745d'],
  [86, -244, 76, '#c9573a'],
  [0, -286, 94, '#e8963a'],
]

export default function TrashScene({ kind = 'nhat-ky', isEmpty = true }) {
  const [width, setWidth] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1200))

  useEffect(() => {
    function handleResize() {
      setWidth(window.innerWidth)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const small = width < 768
  const treeScale = small ? 0.58 : 1.05
  const treeX = small ? width - 58 : width - Math.max(130, width / 2 - 440)
  const basketScale = small ? 0.68 : 0.92
  // Trên laptop/iPad có sidebar bên trái nên dịch giỏ sang phải để không bị che.
  const basketX = small ? 84 : Math.max(368, width / 2 - 330)
  const groundLeavesCount = small ? 9 : 18
  const fallingLeavesCount = small ? 3 : 6

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[560px] overflow-hidden select-none"
    >
      {/* Hai đồi phía sau */}
      <svg viewBox="0 0 1180 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[200px] w-full">
        <path d="M0 60C250 0 480 30 700 56S1050 20 1180 34V200H0z" fill="var(--trash-g1)" />
        <path d="M0 104C260 60 420 120 680 96S1040 70 1180 90V200H0z" fill="var(--trash-g2)" />
      </svg>

      {/* Cây lá vàng mặt cười */}
      <svg width="1" height="1" className="absolute overflow-visible" style={{ left: treeX, bottom: 72 }}>
        <g transform={`scale(${treeScale})`}>
          <path d="M-24 0C-12 -80 -20 -150 -14 -230H14C20 -150 12 -80 26 0z" fill="#74443a" />
          <path d="M-10 -150L-62 -226M10 -170L60 -232" stroke="#74443a" strokeWidth="13" strokeLinecap="round" />
          {CROWN.map(([cx, cy, r, fill], index) => (
            <circle key={index} cx={cx} cy={cy} r={r} fill={fill} />
          ))}
          <g transform="translate(0 -292)" stroke="#54322b" fill="none" strokeWidth="5" strokeLinecap="round">
            <path d="M-30 -4q8 8 16 0M14 -4q8 8 16 0M-12 14q12 12 24 0" />
          </g>
        </g>
      </svg>

      {/* Đồi trước */}
      <svg viewBox="0 0 1180 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[200px] w-full">
        <path d="M0 150C200 120 420 160 640 142S1000 124 1180 146V200H0z" fill="var(--trash-g3)" />
      </svg>

      {/* Giỏ mây đựng lá (nhật ký) hoặc thư */}
      <svg width="1" height="1" className="absolute overflow-visible" style={{ left: basketX, bottom: small ? 76 : 34 }}>
        <g transform={`scale(${basketScale})`}>
          <path d="M-66 -52C-60 -124 60 -124 66 -52" fill="none" stroke="#74443a" strokeWidth="8" />
          {!isEmpty && kind === 'thu' && (
            <>
              {[
                [-34, -8],
                [4, 5],
                [34, -4],
              ].map(([lx, la], index) => (
                <g key={index} transform={`translate(${lx} -58) rotate(${la})`}>
                  <rect x="-27" y="-28" width="54" height="40" rx="5" fill="#fff1cf" />
                  <path d="M-27 -25L0 -6L27 -25" fill="none" stroke="#c9a86a" strokeWidth="2" />
                </g>
              ))}
            </>
          )}
          {!isEmpty && kind === 'nhat-ky' && (
            <>
              {[-40, -16, 10, 34].map((lx, index) => (
                <AutumnLeaf key={index} x={lx} y={-48} rotate={-30 + index * 22} scale={1.1} tintIndex={index} />
              ))}
            </>
          )}
          <path d="M-74 -54H74L60 0H-60z" fill="#a9643f" />
          <path d="M-69 -36H69M-64 -18H64" stroke="#74443a" strokeWidth="4" />
          <rect x="-80" y="-62" width="160" height="14" rx="7" fill="#74443a" />
        </g>
      </svg>

      {/* Lá nằm trên mặt đất */}
      <svg width="100%" height="190" className="absolute bottom-0 left-0 overflow-visible">
        {Array.from({ length: groundLeavesCount }, (_, index) => (
          <AutumnLeaf
            key={index}
            x={(index * 197 + 60) % Math.max(width, 320)}
            y={112 + ((index * 53) % 68)}
            rotate={index * 67}
            scale={0.62 + (index % 3) * 0.14}
            tintIndex={index}
          />
        ))}
      </svg>

      {/* Lá đang rơi */}
      {Array.from({ length: fallingLeavesCount }, (_, index) => (
        <svg
          key={index}
          className="trash-leaf-fall absolute overflow-visible"
          width="30"
          height="40"
          viewBox="-15 -34 30 40"
          style={{
            '--d': `${9 + index * 1.7}s`,
            animationDelay: `${-index * 2.6}s`,
            left: treeX - 190 * treeScale + index * (small ? 60 : 58) * treeScale,
            bottom: small ? 210 : 330,
          }}
          fill={TINT[index % TINT.length]}
        >
          <path d={LEAF_PATH} />
          <path d="M0 5V-24" stroke="#74443a" strokeWidth="1.6" />
        </svg>
      ))}
    </div>
  )
}
