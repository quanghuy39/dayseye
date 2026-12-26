// Bó hoa của tháng: có những cành nào, đã mở chưa, mỗi cành nằm ở đâu. Xem mục 2.11 của bản thiết kế.
// Chỉ nhận dữ liệu rồi trả kết quả, nên kiểm tra được bằng npm test.
import { nextMonth, previousMonth } from './dates.js'

// Mỗi ngày đã viết là một cành, xếp theo ngày. days do getMonthDays trong garden.js tạo ra.
export function getStems(days) {
  return days.filter(({ state }) => ['flower', 'bud', 'leaf'].includes(state))
}

// Chọn tối đa max cành (mặc định 14) rải đều trong tháng để vẽ bó hoa nhỏ trên kệ nhà kính.
export function pickMiniStems(stems, max = 14) {
  if (stems.length <= max) return stems
  const result = []
  for (let i = 0; i < max; i++) {
    const index = Math.round((i * (stems.length - 1)) / (max - 1))
    result.push(stems[index])
  }
  return result
}

// Ngày bó hoa mở: ngày 1 của tháng sau.
export const getOpenDay = (month) => `${nextMonth(month)}-01`

export const isBouquetOpen = (month, today) => today >= getOpenDay(month)

// Ngày 1, 2, 3: trang chủ mời xem bó hoa của tháng trước. Các ngày khác trả về null.
export function getInvitedMonth(today) {
  return Number(today.slice(8)) <= 3 ? previousMonth(today.slice(0, 7)) : null
}

// Các vòng cung từ sau ra trước. length là chiều dài cành, angle là góc xòe tối đa mỗi bên (độ).
// Ít cành thì dùng ít vòng và cành ngắn hơn, để bó hoa vẫn tròn trịa.
function getRings(count) {
  if (count <= 3) return [{ length: 215, angle: 30 }]
  if (count <= 8) return [{ length: 250, angle: 36 }, { length: 178, angle: 26 }]
  if (count <= 16) return [{ length: 276, angle: 46 }, { length: 212, angle: 40 }, { length: 154, angle: 26 }]
  return [
    { length: 300, angle: 52 },
    { length: 246, angle: 48 },
    { length: 192, angle: 42 },
    { length: 146, angle: 30 },
  ]
}
const SPACE = 78 // hai bông cạnh nhau cách nhau tối đa bấy nhiêu

// Chỗ của từng cành: [{ length, angle }, ...], đủ count phần tử. Mọi cành chụm về điểm (0, 0), angle âm là ngả sang trái.
export function arrangeStems(count) {
  const rings = getRings(count)
  const total = rings.reduce((sum, ring) => sum + ring.length * ring.angle, 0)
  const places = []

  rings.forEach((ring, ringIndex) => {
    // Vòng càng rộng thì càng nhiều cành, vòng cuối nhận hết phần còn lại nên không thiếu cành nào.
    const isLast = ringIndex === rings.length - 1
    const ringCount = isLast ? count - places.length : Math.round((count * ring.length * ring.angle) / total)
    const step = Math.min((SPACE / ring.length) * (180 / Math.PI), (2 * ring.angle) / Math.max(1, ringCount - 1))
    for (let index = 0; index < ringCount; index++) {
      const fromMiddle = index - (ringCount - 1) / 2 // 0 là cành chính giữa
      // Cành cao cành thấp cho tự nhiên, hai bên giống nhau nên vẫn cân.
      const isHigh = Math.floor(Math.abs(fromMiddle)) % 2 === 0
      places.push({ length: ring.length + (isHigh ? 8 : -8), angle: fromMiddle * step })
    }
  })
  return places
}
