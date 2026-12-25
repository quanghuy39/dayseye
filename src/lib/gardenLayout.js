// Vị trí từng ngày trong khu vườn ở trang chủ: 3 hàng, điện thoại 4 hàng, mỗi hàng đứng trên một quả đồi.
import { PHONE_HILLS, WIDE_HILLS } from '../components/SceneParts.jsx'
import { getHillY } from './hills.js'

// Mỗi hàng:
//   count  số ngày, hàng cuối nhận hết phần còn lại
//   hill   đứng trên quả đồi nào, offset là thấp hơn mép đồi bao nhiêu (theo khung vẽ của đồi)
//   size   cỡ cây khi đủ chỗ, fit giới hạn cỡ cây theo khoảng cách giữa hai ngày để hoa không chạm nhau
//   tone   bộ màu của hàng (chữ, thân cây, đất), xem .garden-row-1..4 trong index.css
const WIDE = {
  width: 1180,
  height: 392,
  hills: WIDE_HILLS,
  rows: [
    { count: 10, hill: 1, offset: 4, size: 0.7, fit: 0.0115, tone: 1 },
    { count: 10, hill: 2, offset: 5, size: 0.86, fit: 0.0135, tone: 2 },
    { count: 11, hill: 3, offset: 6, size: 1.06, fit: 0.0165, tone: 3 },
  ],
}
const PHONE = {
  width: 390,
  height: 412,
  hills: PHONE_HILLS,
  rows: [
    { count: 8, hill: 1, offset: 3, size: 0.52, fit: 0.0108, tone: 1 },
    { count: 8, hill: 2, offset: 4, size: 0.54, fit: 0.011, tone: 2 },
    { count: 8, hill: 3, offset: 5, size: 0.56, fit: 0.0114, tone: 3 },
    { count: 7, hill: 3, offset: 78, size: 0.6, fit: 0.0114, tone: 4 },
  ],
}

// box: kích thước thật trên màn hình { isPhone, width, height, left, right }, left và right là hai mép của khu vườn.
// Trả về vị trí gốc cây của từng ngày: [{ x, y, scale, space, tone, isFront }, ...]
export function placeDays(dayCount, { isPhone, width, height, left, right }) {
  const { rows, hills, ...view } = isPhone ? PHONE : WIDE
  const places = []

  rows.forEach((row, rowIndex) => {
    const isFront = rowIndex === rows.length - 1
    const count = isFront ? dayCount - places.length : row.count
    const space = (right - left) / (count - 1)
    // Tháng 28 ngày thì hàng cuối thưa hơn, nên tính cỡ cây theo khoảng cách của hàng đủ ngày.
    const fullSpace = (right - left) / (row.count - 1)
    const scale = Math.min((row.size * height) / view.height, row.fit * fullSpace)

    for (let index = 0; index < count; index++) {
      const x = left + space * index
      const hillY = getHillY(hills[row.hill], (x / width) * view.width) + row.offset
      places.push({ x, y: (hillY / view.height) * height, scale, space: fullSpace, tone: row.tone, isFront })
    }
  })
  return places
}
