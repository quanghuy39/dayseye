// Trang chủ: cảnh nền, lời chào, ngày và câu hỏi hôm nay.
import { Link } from 'react-router'
import AccountMenu from '../components/AccountMenu.jsx'
import Avatar from '../components/Avatar.jsx'
import GardenScene from '../components/GardenScene.jsx'
import HomeQuestion from '../components/HomeQuestion.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { formatLongDate, toDay } from '../lib/dates.js'

export default function HomePage({ now, greeting, scene }) {
  const { profile } = useAuth()
  const name = profile.display_name

  return (
    <>
      <GardenScene />

      <main className="relative px-5 pt-[calc(22px+env(safe-area-inset-top))] pb-32 md:pt-7.5 md:pr-7 md:pb-7 md:pl-[calc(276px+var(--safe-left))]">
        {/* Chỉ trên điện thoại: hai khối trống xếp bên phải, khối dưới nằm đúng chỗ mặt trời (xem GardenScene).
            Chữ tự chảy quanh khối này nên câu hỏi dài mấy cũng không đè lên mặt trời. */}
        <div className="float-right h-[calc(43.6dvh-86px-env(safe-area-inset-top))] w-0 md:hidden" />
        <div className="float-right clear-right h-34 w-34 md:hidden" />

        <header className="relative z-10 flex items-center gap-2.5 md:items-start">
          <div className="min-w-0 flex-1 md:pt-1">
            <h1 className="line-clamp-2 text-lg leading-[1.3] font-semibold wrap-anywhere md:text-[22px]">
              {greeting}
              {name && `, ${name}`}
            </h1>
            <p className="text-[13px] md:text-[15px]">{formatLongDate(now)}</p>
          </div>
          <Link
            to="/thong-bao"
            aria-label="Thông báo"
            className="press-soft flex size-11.5 shrink-0 items-center justify-center rounded-full bg-card md:size-12"
          >
            <Icon name="bell" size={22} />
          </Link>
          {/* Từ 768px, menu tài khoản đã có trong sidebar. */}
          <AccountMenu
            placement="bottom"
            className="shrink-0 md:hidden"
            buttonClassName="block rounded-full"
            buttonLabel="Menu tài khoản"
          >
            <Avatar profile={profile} className="size-11.5" />
          </AccountMenu>
        </header>

        <HomeQuestion today={toDay(now)} isNight={scene === 'toi'} />
      </main>
    </>
  )
}
