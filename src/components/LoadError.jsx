// Báo không tải được dữ liệu, kèm nút thử lại. inCard: đặt trong thẻ, dùng khi trang có nền vẽ.
// compact: nơi gọi đã có thẻ và khoảng cách riêng.
// relative: để thẻ nằm trên cột hòm thư ở trang Thư tương lai.
import Button from './Button.jsx'

export default function LoadError({ message, onRetry, inCard = false, compact = false }) {
  let space = 'mt-6'
  if (inCard) space = 'relative mt-4 rounded-3xl bg-card p-5'
  if (compact) space = ''

  return (
    <div
      role="alert"
      className={`flex flex-col items-start gap-3 ${space}`}
    >
      <p>{message}</p>
      <Button onClick={onRetry}>Thử lại</Button>
    </div>
  )
}
