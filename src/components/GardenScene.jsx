// Cảnh nền trang chủ: trời, mặt trời hoặc trăng, mây, sao và 4 lớp đồi.
// File này chỉ vẽ hình. Màu, mây hay sao do data-scene trong index.css quyết định.
// Cây của từng ngày là nội dung bấm được nên nằm riêng trong HomeGarden.jsx.
import { Cloud, Hills, PHONE_HILLS, Stars, WIDE_HILLS } from './SceneParts.jsx'
import StreakSun from './StreakSun.jsx'

export default function GardenScene({ streak }) {
  return (
    <div className="scene garden-scene absolute inset-0 -z-10" aria-hidden="true">
      <div className="absolute inset-0 bg-(--sky)">
        <Stars />
      </div>

      {/* Dưới 1024px, mặt trời đặt theo mép đồi để luôn nằm giữa câu hỏi và khu vườn (HomePage chừa sẵn chỗ).
          Từ 1024px, mặt trời ở bên phải câu hỏi và cao thấp theo giờ. */}
      <StreakSun
        streak={streak}
        className="-right-9 bottom-[calc(var(--garden-height)-52px)] w-58 md:right-0.5 md:bottom-[calc(var(--garden-height)-31px)] md:w-89 lg:top-(--sun-top) lg:right-4 lg:bottom-auto lg:w-[min(390px,48dvh)] lg:-translate-y-1/2"
      />

      <Cloud className="top-10 right-28 hidden w-33 md:block lg:right-91" />

      <Hills paths={PHONE_HILLS} viewBox="0 0 390 412" className="h-(--garden-height) md:hidden" />
      <Hills paths={WIDE_HILLS} viewBox="0 0 1180 392" className="hidden h-(--garden-height) md:block" />
    </div>
  )
}
