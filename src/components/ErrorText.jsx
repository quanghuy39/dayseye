// Dòng báo lỗi màu đỏ. Không có lỗi thì không hiện gì.
export default function ErrorText({ children }) {
  if (!children) return null
  return (
    <p role="alert" className="text-sm font-medium text-error">
      {children}
    </p>
  )
}
