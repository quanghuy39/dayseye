// Đoạn đường giữa hai cảnh, chỉ hiện trong lúc quay: đồi nối liền, con suối và cây cầu ngăn vườn hoa của tháng với khu vườn lớn.
// Ở đây chỉ có hình: usePanorama.js điền đường đồi, đường suối (data-hill) và chỗ của từng hình (data-hill-prop) trước mỗi lần quay.
// Số liệu lấy từ panorama.js, tên phải khớp.
import { useEffect, useRef } from 'react'
import { attachStreamPlay } from '../lib/streamPlay.js'
import { BushArt, TreeArt } from './BigGardenItems.jsx'
import { Bud, Sprout } from './Flower.jsx'
import { GrassTuft, Mushroom, Wildflower } from './GardenProps.jsx'
import SceneryArt from './SceneryArt.jsx'

const LAYER = 'absolute top-0 left-0 h-full w-full overflow-visible will-change-transform'

function At({ name, children }) {
  return <g data-hill-prop={name}>{children}</g>
}

// Cầu gỗ cong bắc qua suối. Gốc (0, 0) ở giữa cầu, ngang mặt đất.
function Bridge() {
  return (
    <>
      <path d="M-92 20Q0 -14 92 20L92 30Q0 4 -92 30z" fill="#000" opacity="0.14" />
      <path d="M-104 6Q0 -58 104 6L104 24Q0 -36 -104 24z" fill="var(--bg-wood-dark)" />
      <path d="M-104 0Q0 -64 104 0L104 12Q0 -50 -104 12z" fill="var(--bg-wood)" />
      <path
        d="M-82 -11V2M-60 -20V-7M-38 -27V-14M-14 -31V-18M12 -31V-18M36 -27V-14M58 -21V-8M80 -12V1"
        stroke="var(--bg-wood-dark)"
        strokeWidth="3"
      />
      <g stroke="#74443a" strokeLinecap="round" fill="none">
        <path d="M-98 4V-34M-52 -20V-58M0 -32V-70M52 -20V-58M98 4V-34" strokeWidth="6" />
        <path d="M-98 -28Q0 -98 98 -28" strokeWidth="6" />
        <path d="M-98 -12Q0 -80 98 -12" strokeWidth="4" />
      </g>
    </>
  )
}

const Stone = () => (
  <>
    <ellipse rx="17" ry="11" fill="var(--bg-stone-2)" />
    <ellipse cx="-3" cy="-3" rx="12" ry="7" fill="var(--bg-stone-3)" />
  </>
)

export default function PanoramaHills({ isNight }) {
  const groundRef = useRef(null)
  useEffect(() => attachStreamPlay(groundRef.current), [])

  return (
    <div className="panorama-hills pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg data-pan="far-month" className={LAYER}>
        <path data-hill="farMonth" fill="var(--hill-1)" />
      </svg>
      <svg data-pan="far-garden" className={LAYER}>
        <path data-hill="farGarden" fill="var(--hill-1)" />
      </svg>
      <svg ref={groundRef} data-pan="ground" className={LAYER}>
        <path data-hill="middle" fill="var(--hill-2)" />
        <path data-hill="near" fill="var(--hill-3)" />
        <path data-hill="front" fill="var(--hill-4)" />

        <path data-hill="bank" fill="var(--bg-path)" />
        <path data-hill="water" className="stream-water" fill="var(--bg-pond-2)" />
        <path data-hill="shine" fill="var(--bg-pond-1)" opacity="0.7" />
        <path data-hill="flow" className="stream-flow" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="14 22" strokeLinecap="round" opacity="0.6" />
        {/* Gợn nước do streamPlay.js thêm vào, chỉ hiện trong lòng suối */}
        <clipPath id="stream-clip">
          <path data-hill="water" />
        </clipPath>
        <g data-ripples="" clipPath="url(#stream-clip)" />

        {/* Hàng xa */}
        <g className="garden-row-1">
          <At name="budFar"><Bud color="#F3B8C6" stem="var(--garden-stem)" /></At>
          <At name="sproutFar"><Sprout color="var(--garden-stem)" /></At>
        </g>
        <At name="tuft"><GrassTuft x={0} y={0} /></At>
        <At name="tree"><TreeArt /></At>
        <g className="garden-row-2">
          <At name="budNear"><Bud color="#FDBB2E" stem="var(--garden-stem)" /></At>
          <At name="sproutNear"><Sprout color="var(--garden-stem)" /></At>
        </g>
        {['stone0', 'stone1', 'stone2'].map((name) => (
          <At key={name} name={name}><Stone /></At>
        ))}

        {/* Cầu, có hai đèn lồng như dọc lối đi ở khu vườn lớn */}
        <At name="lampRight"><SceneryArt kind="lantern" lit={isNight} /></At>
        <At name="bridge"><Bridge /></At>
        <At name="lampLeft"><g transform="scale(-1 1)"><SceneryArt kind="lantern" lit={isNight} /></g></At>

        {/* Hàng gần */}
        <At name="mushroom"><Mushroom x={0} y={0} /></At>
        <g className="garden-row-3">
          <At name="budFront"><Bud color="#C6B5F5" stem="var(--garden-stem)" /></At>
          <At name="sproutFront"><Sprout color="var(--garden-stem)" /></At>
        </g>
        <At name="flowersLeft"><Wildflower x={0} y={0} /></At>
        <At name="bushLeft"><BushArt /></At>
        <At name="bushRight"><BushArt /></At>
        <At name="lily">
          <ellipse rx="34" ry="12" fill="#6b9a3a" />
          <path d="M0 -4C-18 -8 -24 -20 -20 -30C-8 -26 0 -16 0 -4zM0 -4C18 -8 24 -20 20 -30C8 -26 0 -16 0 -4z" fill="#f9d5de" />
          <path d="M0 -4C-10 -14 -9 -28 0 -38C9 -28 10 -14 0 -4z" fill="#fdeaf0" />
        </At>
        {['stone3', 'stone4', 'stone5', 'stone6'].map((name) => (
          <At key={name} name={name}><Stone /></At>
        ))}
        <At name="flowersRight"><Wildflower x={0} y={0} /></At>

        {/* Cá nhảy lên khi chạm vào suối */}
        <g data-fish="" opacity="0">
          <path d="M-15 0L-27 -8Q-23 0 -27 8z" fill="#e8743b" />
          <path d="M-18 0Q-4 -13 17 -2Q20 0 17 2Q-4 13 -18 0z" fill="#f59a5b" />
          <path d="M-8 5Q4 9 15 3Q4 3 -8 5z" fill="#fdeaf0" />
          <circle cx="10" cy="-2" r="1.8" fill="#23211d" />
        </g>
      </svg>
    </div>
  )
}
