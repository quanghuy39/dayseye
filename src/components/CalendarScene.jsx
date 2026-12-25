// Nền trang Lịch viết: trời hồng (buổi tối màu tím), mây, sao và đồi. Màu nằm trong index.css, lớp .calendar-page.
import { Cloud, Hills, PHONE_HILLS, Stars, WIDE_HILLS } from './SceneParts.jsx'

// Vị trí sao: [ngang, dọc] theo phần trăm màn hình, và bán kính. Tránh chỗ có tiêu đề.
const CALENDAR_STARS = [
  [24, 9.6, 1.4],
  [46, 8.8, 1.3],
  [63, 6.6, 1.5],
  [97, 8.5, 1.3],
  [78, 3, 1.4],
  [82, 55, 1.6],
  [93, 55.3, 1.6],
  [22, 40, 1.3],
  [1, 30, 1.5],
  [98, 44, 1.4],
]

export default function CalendarScene() {
  return (
    <div className="scene calendar-scene fixed inset-0 -z-10 overflow-hidden bg-(--sky)" aria-hidden="true">
      <Stars stars={CALENDAR_STARS} />
      <Cloud className="top-32 left-[34%] w-20 md:top-24 md:left-[52%] md:w-30 lg:top-5 lg:left-[46%] lg:w-33" />
      <Hills paths={PHONE_HILLS} viewBox="0 0 390 412" className="h-[34%] md:hidden" />
      <Hills paths={WIDE_HILLS} viewBox="0 0 1180 392" className="hidden h-[33%] md:block" />
    </div>
  )
}
