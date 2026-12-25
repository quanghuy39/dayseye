// Trang viết nhật ký, làm ở giai đoạn 3. Không có sidebar và menu dưới.
import { Link } from 'react-router'
import Icon from '../components/Icon.jsx'

export default function WritePage() {
  return (
    <main className="min-h-dvh bg-write-page px-4.5 pt-[calc(20px+env(safe-area-inset-top))] pb-8 md:px-8">
      <Link to="/" aria-label="Quay lại" className="flex size-11.5 items-center justify-center rounded-full bg-field">
        <Icon name="back" />
      </Link>
      <h1 className="mt-6 text-[28px] leading-[1.3] font-semibold">Viết nhật ký</h1>
      <p className="mt-1 text-ink-soft">Đang xây dựng</p>
    </main>
  )
}
