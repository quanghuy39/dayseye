// Báo không tải được dữ liệu, kèm nút thử lại.
import Button from './Button.jsx'

export default function LoadError({ message, onRetry }) {
  return (
    <div role="alert" className="mt-6 flex flex-col items-start gap-3">
      <p>{message}</p>
      <Button onClick={onRetry}>Thử lại</Button>
    </div>
  )
}
