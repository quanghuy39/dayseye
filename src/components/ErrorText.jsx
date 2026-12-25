// Dòng báo lỗi màu đỏ. Không có lỗi thì không hiện gì. inCard: đặt trong thẻ, dùng khi trang có nền vẽ.
export default function ErrorText({ inCard = false, children }) {
  if (!children) return null
  return (
    <p role="alert" className={`text-sm font-medium text-error ${inCard ? 'rounded-2xl bg-card px-4 py-3' : ''}`}>
      {children}
    </p>
  )
}
