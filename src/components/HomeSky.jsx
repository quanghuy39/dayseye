// Bầu trời dùng chung cho hai cảnh ở trang chủ: sao, mặt trời hoặc trăng, mây.
// Chỉ có một mặt trời. Khi quay sang cảnh kia, usePanorama.js dời và phóng nó tới chỗ mới.
import { Cloud, Stars } from './SceneParts.jsx'
import StreakSun from './StreakSun.jsx'

export default function HomeSky({ streak }) {
  return (
    <div className="scene absolute inset-0 overflow-hidden bg-(--sky)" aria-hidden="true">
      <Stars />
      <div data-pan="sun" className="absolute top-0 left-0 size-[410px] origin-top-left will-change-transform">
        <StreakSun streak={streak} className="inset-0 size-full" />
      </div>
      <div data-pan="cloud" className="absolute top-0 left-0 w-33 will-change-transform">
        <Cloud className="top-0 left-0 w-full" />
      </div>
    </div>
  )
}
