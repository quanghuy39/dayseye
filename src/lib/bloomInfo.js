// Chọn tiêu đề, dòng mô tả và hình hiển thị cho hộp báo sau khi hoàn thành bài (mục 2.28).
// Dùng lại getDayFlowers từ garden.js để đếm, không viết quy tắc thứ hai.
import { formatShortDay, isOnTime } from './dates.js'
import { getDayFlowers } from './garden.js'

export function getBloomInfo({ day, publishedAt, mood, dayEntries, hasAnswer = false }) {
  const date = formatShortDay(day)
  const onTime = isOnTime(publishedAt, day)

  // Câu cũ dùng khi là bông đầu tiên hoặc khi chưa tải được / lỗi mạng (dayEntries === null).
  const fallback = !mood
    ? {
        kind: 'leaf',
        title: `Ngày ${date} có thêm một cây lá xanh`,
        message: `Chọn cảm xúc cho bài thì cây sẽ ${onTime ? 'nở hoa' : 'thành nụ hoa'}.`,
        flowers: [],
      }
    : onTime
      ? {
          kind: 'single',
          title: `Bông hoa ngày ${date} đã nở`,
          message: `Bạn chọn cảm xúc ${mood.name}.`,
          flowers: [],
        }
      : {
          kind: 'single',
          title: `Ngày ${date} có thêm một nụ hoa`,
          message: `Bạn chọn cảm xúc ${mood.name}. Bài viết bù thì mọc nụ hoa.`,
          flowers: [],
        }

  if (!Array.isArray(dayEntries)) return fallback

  const flowers = getDayFlowers(day, dayEntries)
  const moodCount = dayEntries.filter((entry) => entry.mood).length

  if (mood) {
    if (moodCount <= 1) return fallback
    if (moodCount <= 3) {
      return {
        kind: 'cluster',
        title: onTime
          ? `Ngày ${date} có thêm một bông hoa nữa`
          : `Ngày ${date} có thêm một nụ hoa nữa`,
        message: `Khóm hoa ngày này giờ có ${flowers.length} bông.`,
        flowers,
      }
    }
    return {
      kind: 'cluster',
      title: `Đã lưu thêm một bài cho ngày ${date}`,
      message: 'Khóm hoa đã đủ 3 bông, nên giữ 3 bài dài nhất trong ngày.',
      flowers,
    }
  }

  // Bài vừa hoàn thành không chọn cảm xúc.
  if (flowers.length > 0) {
    return {
      kind: 'cluster',
      title: `Đã lưu thêm một bài cho ngày ${date}`,
      message: 'Bài không chọn cảm xúc nên không mọc thêm hoa.',
      flowers,
    }
  }

  if (dayEntries.length >= 2 || hasAnswer) {
    return {
      kind: 'leaf',
      title: `Đã lưu thêm một bài cho ngày ${date}`,
      message: '',
      flowers: [],
    }
  }

  return fallback
}
