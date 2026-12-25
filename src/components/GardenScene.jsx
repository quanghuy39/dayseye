// Cảnh nền trang chủ: trời, mặt trời hoặc trăng, mây, sao và 4 lớp đồi.
// File này chỉ vẽ hình. Màu, mây hay sao do data-scene trong index.css quyết định.
import { Cloud, Hills, PHONE_HILLS, Stars, WIDE_HILLS } from './SceneParts.jsx'

export default function GardenScene() {
  return (
    <div className="scene fixed inset-0 overflow-hidden bg-(--sky)" aria-hidden="true">
      <Stars />

      {/* Mặt trời là hình riêng, không giãn cùng đồi nên luôn tròn. */}
      <svg
        viewBox="0 0 410 410"
        className="absolute top-[43.6%] -right-9 w-58 -translate-y-1/2 md:top-[45.8%] md:right-0.5 md:w-[min(356px,50vh)] lg:top-(--sun-top) lg:right-4 lg:w-[min(410px,50vh)]"
      >
        <circle cx="205" cy="205" r="205" fill="var(--halo-outer)" />
        <circle cx="205" cy="205" r="155" fill="var(--halo-inner)" />
        <circle cx="205" cy="205" r="106" fill="var(--sun)" />
      </svg>

      <Cloud className="top-10 right-28 hidden w-33 md:block lg:right-91" />

      <Hills paths={PHONE_HILLS} viewBox="0 0 390 412" className="h-[48.8%] md:hidden" />
      <Hills
        paths={WIDE_HILLS}
        viewBox="0 0 1180 392"
        className="hidden md:block md:h-[41.3%] lg:h-[47.8%] xl:h-[43.6%]"
      />
    </div>
  )
}
