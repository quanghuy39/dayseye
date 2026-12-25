// Báo không có bài: địa chỉ sai, bài đã xóa hoặc là bài của người khác.
import { Link } from 'react-router'

export default function NotFoundEntry() {
  return (
    <>
      <h1 className="text-[28px] leading-[1.3] font-semibold">Không tìm thấy bài này</h1>
      <p className="mt-1 text-ink-soft">Bài đã bị xóa hoặc đường dẫn không đúng.</p>
      <Link
        to="/nhat-ky"
        className="mt-5 inline-flex h-12 items-center press-main rounded-full bg-brand px-6 font-semibold text-on-brand"
      >
        Về danh sách nhật ký
      </Link>
    </>
  )
}
