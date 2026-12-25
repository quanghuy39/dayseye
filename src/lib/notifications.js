// Danh sách ở trang Thông báo, theo mục 2.6 của bản thiết kế.
// Chỉ nhận dữ liệu rồi trả kết quả, không gọi Supabase, nên kiểm tra được bằng npm test.
import { addDays, formatFullDay, formatShortDay, getAnswerDays, toDay } from './dates.js'

const ANSWER_DAYS = 3 // trả lời bù được trong 3 ngày

//   letters       các thư đã đến ngày mà chưa mở
//   answeredDays  những ngày đã trả lời câu hỏi, trong 4 ngày gần nhất
//   hasEntry      hôm nay đã có bài hoàn thành
// Mỗi thông báo có dạng { kind, to, title, detail }, kind là 'letter', 'question' hoặc 'today'.
export function getNotifications({ today, letters, answeredDays, hasEntry }) {
  const letterItems = letters.map((letter) => ({
    kind: 'letter',
    to: `/thu/${letter.id}`,
    title: 'Một lá thư đã đến ngày mở',
    detail: `${letter.title}, viết ${formatFullDay(toDay(new Date(letter.created_at)))}`,
  }))

  // getAnswerDays xếp ngày cũ nhất trước, nên câu sắp hết hạn đứng trước.
  const questionItems = getAnswerDays(today)
    .filter((day) => day !== today && !answeredDays.includes(day))
    .map((day) => {
      const lastDay = addDays(day, ANSWER_DAYS)
      return {
        kind: 'question',
        to: `/cau-hoi?ngay=${day}`,
        title: `Câu hỏi ngày ${formatShortDay(day)} chưa trả lời`,
        detail: `Còn trả lời bù được đến hết ${lastDay === today ? 'hôm nay' : `ngày ${formatShortDay(lastDay)}`}`,
      }
    })

  const items = [...letterItems, ...questionItems]
  if (!hasEntry && !answeredDays.includes(today)) {
    items.push({
      kind: 'today',
      to: '/nhat-ky/viet',
      title: 'Hôm nay bạn chưa viết',
      detail: 'Viết một bài hoặc trả lời câu hỏi để khu vườn có thêm một cây',
    })
  }
  return items
}
