// Đồi của cảnh "Tháng này". Trời, mặt trời và mây nằm ở HomeSky.jsx vì dùng chung với khu vườn lớn.
// Cây của từng ngày là nội dung bấm được nên nằm riêng trong HomeGarden.jsx.
import { Hills, PHONE_HILLS, WIDE_HILLS } from './SceneParts.jsx'

export default function GardenScene() {
  return (
    <div className="scene garden-scene absolute inset-0 -z-10" aria-hidden="true">
      {/* Hai khung trống đánh dấu chỗ của mặt trời và mây, usePanorama.js đo rồi đặt hình thật vào.
          Dưới 1024px, mặt trời đặt theo mép đồi để luôn nằm giữa câu hỏi và khu vườn (HomePage chừa sẵn chỗ).
          Từ 1024px, mặt trời ở bên phải câu hỏi và cao thấp theo giờ. */}
      <div
        data-sun-spot=""
        className="invisible absolute -right-9 bottom-[calc(var(--garden-height)-52px)] aspect-square w-58 md:right-0.5 md:bottom-[calc(var(--garden-height)-31px)] md:w-89 lg:top-(--sun-top) lg:right-4 lg:bottom-auto lg:w-[min(390px,48dvh)] lg:-translate-y-1/2"
      />
      <div data-cloud-spot="" className="invisible absolute top-10 right-28 h-17 w-33 lg:right-91" />

      <Hills paths={PHONE_HILLS} viewBox="0 0 390 412" className="month-hills own-hills h-(--garden-height) md:hidden" />
      <Hills paths={WIDE_HILLS} viewBox="0 0 1180 392" className="month-hills own-hills hidden h-(--garden-height) md:block" />
    </div>
  )
}
