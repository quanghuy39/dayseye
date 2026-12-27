// Hook xử lý lúc bấm vào một ngày, dùng chung cho khu vườn trang chủ và Lịch viết.
// Cây phản ứng trong 0,6 giây rồi mới mở hộp của ngày. Mầm cây của hôm nay thì sang trang viết.
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { isMotionReduced, play } from './scenePlay.js'

const WAIT_TIME = 600
const DAY_PLAY_TIME = 1800 // khớp với chuyển động của hoa trong index.css

// month là tháng đang xem, onOpen(day) mở hộp của ngày. Trả về hàm dùng cho onClick của mỗi ngày.
export function useDayTouch({ month, today, onOpen }) {
  const navigate = useNavigate()
  const timer = useRef(null) // khác null nghĩa là đang chờ mở

  // React gọi hàm dọn dẹp này khi đổi tháng, sang ngày mới hoặc rời trang.
  useEffect(() => {
    return () => {
      clearTimeout(timer.current)
      timer.current = null
    }
  }, [month, today])

  return function handleDayClick(event, { day, state }) {
    const button = event.currentTarget
    const isSprout = state === 'sprout'
    // Mầm cây là đường dẫn. Bấm kèm các phím này hoặc bấm nút chuột giữa là mở tab mới, để trình duyệt tự làm.
    const opensNewTab = event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey
    if (isSprout && opensNewTab) return
    if (isSprout && !timer.current && isMotionReduced()) return // đường dẫn tự mở ngay

    event.preventDefault()
    if (timer.current) return // đang chờ mở, bấm thêm không mở hai hộp

    function open() {
      timer.current = null
      if (isSprout) return navigate('/nhat-ky/viet')
      // Safari không tự đưa con trỏ vào nút khi bấm. Phải có thì đóng hộp xong con trỏ mới về đúng ngày này.
      button.focus({ preventScroll: true })
      onOpen(day)
    }

    if (state === 'empty' || isMotionReduced()) return open()
    // Đánh thức / đuổi khách đang đậu trên hoa, nụ, cây lá hoặc mầm này trước khi mở hộp của ngày.
    button.dispatchEvent(new Event('flower-drag', { bubbles: true }))
    play(button, DAY_PLAY_TIME)
    timer.current = setTimeout(open, WAIT_TIME)
  }
}
