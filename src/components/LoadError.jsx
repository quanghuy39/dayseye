// Báo không tải được dữ liệu, kèm nút thử lại. inCard: đặt trong thẻ, dùng khi trang có nền vẽ.
// relative: để thẻ nằm trên cột hòm thư ở trang Thư tương lai.
import Button from './Button.jsx'

export default function LoadError({ message, onRetry, inCard = false }) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-start gap-3 ${inCard ? 'relative mt-4 rounded-3xl bg-card p-5' : 'mt-6'}`}
    >
      <p>{message}</p>
      <Button onClick={onRetry}>Thử lại</Button>
    </div>
  )
}
