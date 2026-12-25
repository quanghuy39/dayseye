// Trang hiện ra khi đường dẫn sai.
import { Link } from 'react-router'
import SimplePage from '../components/SimplePage.jsx'

export default function NotFoundPage() {
  return (
    <SimplePage title="Không tìm thấy" message="Đường dẫn này không có trong web.">
      <Link to="/" className="mt-5 inline-flex h-12 items-center press-main rounded-full bg-brand px-6 font-semibold text-on-brand">
        Về trang chủ
      </Link>
    </SimplePage>
  )
}
