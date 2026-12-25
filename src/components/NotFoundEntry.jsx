// Hai lời báo khi không mở được bài: không tìm thấy, và bài đang ở "Đã xóa gần đây".
import { Link } from 'react-router'

function Notice({ title, message, to, linkText }) {
  return (
    <>
      <h1 className="text-[28px] leading-[1.3] font-semibold">{title}</h1>
      <p className="mt-1 text-ink-soft">{message}</p>
      <Link
        to={to}
        className="mt-5 inline-flex h-12 items-center press-main rounded-full bg-brand px-6 font-semibold text-on-brand"
      >
        {linkText}
      </Link>
    </>
  )
}

// Địa chỉ sai, bài đã xóa hẳn hoặc là bài của người khác.
export default function NotFoundEntry() {
  return (
    <Notice
      title="Không tìm thấy bài này"
      message="Bài đã bị xóa hẳn hoặc đường dẫn không đúng."
      to="/nhat-ky"
      linkText="Về danh sách nhật ký"
    />
  )
}

export function DeletedEntry() {
  return (
    <Notice
      title="Bài này đang ở “Đã xóa gần đây”"
      message="Khôi phục bài rồi mới đọc và sửa được."
      to="/nhat-ky/da-xoa"
      linkText="Mở “Đã xóa gần đây”"
    />
  )
}
