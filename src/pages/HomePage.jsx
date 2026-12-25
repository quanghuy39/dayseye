// Trang chủ: cảnh nền, lời chào, ngày và chỗ dành cho câu hỏi hôm nay.
import { Link } from 'react-router'
import GardenScene from '../components/GardenScene.jsx'
import Icon from '../components/Icon.jsx'
import { formatLongDate } from '../lib/dates.js'

export default function HomePage({ now, greeting }) {
  return (
    <>
      <GardenScene />

      <main className="relative px-5 pt-[calc(22px+env(safe-area-inset-top))] pb-32 md:pt-7.5 md:pr-7 md:pb-7 md:pl-[calc(276px+var(--safe-left))]">
        <header className="flex items-center gap-2.5 md:items-start">
          <div className="flex-1 md:pt-1">
            <h1 className="text-lg leading-[1.3] font-semibold md:text-[22px]">{greeting}</h1>
            <p className="text-[13px] md:text-[15px]">{formatLongDate(now)}</p>
          </div>
          <Link
            to="/thong-bao"
            aria-label="Thông báo"
            className="flex size-11.5 items-center justify-center rounded-full bg-card md:size-12"
          >
            <Icon name="bell" size={22} />
          </Link>
          {/* Từ 768px, Cài đặt đã có trong sidebar. */}
          <Link
            to="/cai-dat"
            aria-label="Cài đặt"
            className="flex size-11.5 items-center justify-center rounded-full bg-avatar text-on-brand md:hidden"
          >
            <Icon name="user" size={22} />
          </Link>
        </header>

        {/* Chừa bên phải cho mặt trời ở màn hình ngang */}
        <section className="mt-5 md:mt-9 md:max-w-125 lg:mr-78 xl:max-w-150">
          <h2 className="text-[13px] font-semibold md:text-[15px]">Câu hỏi hôm nay</h2>
          <p className="mt-1 text-[23px] leading-[1.3] font-bold text-balance md:mt-2 md:text-[32px] md:leading-[1.26] md:tracking-[-0.01em]">
            Câu hỏi sẽ xuất hiện ở đây
          </p>
        </section>
      </main>
    </>
  )
}
