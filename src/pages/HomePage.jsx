// Trang chủ: cảnh nền, lời chào, ngày, câu hỏi hôm nay và khu vườn tháng này.
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import AccountMenu from '../components/AccountMenu.jsx'
import Avatar from '../components/Avatar.jsx'
import BouquetInvite from '../components/BouquetInvite.jsx'
import DayDialog from '../components/DayDialog.jsx'
import GardenScene from '../components/GardenScene.jsx'
import HomeGarden from '../components/HomeGarden.jsx'
import HomeQuestion from '../components/HomeQuestion.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../lib/AuthContext.jsx'
import { getInvitedMonth } from '../lib/bouquet.js'
import { formatLongDate, toDay } from '../lib/dates.js'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { useDayTouch } from '../lib/useDayTouch.js'
import { useGarden } from '../lib/useGarden.js'

export default function HomePage({ now, greeting, scene }) {
  const { profile } = useAuth()
  const { dueIds } = useDueLetters()
  const name = profile.display_name
  const today = toDay(now)
  const month = today.slice(0, 7)
  const { days, stats, error, reload } = useGarden(month, today)
  const [openDay, setOpenDay] = useState(null)
  const handleDayClick = useDayTouch({ month, today, onOpen: setOpenDay })
  const openItem = days?.find((item) => item.day === openDay)
  const invitedMonth = getInvitedMonth(today)

  // Khách vừa tới, do nút "Xem khu vườn" ở hộp báo hoa nở gửi sang. Đọc xong thì xóa khỏi lịch sử trang,
  // để tải lại trang không thấy khách bay vào lần nữa.
  const location = useLocation()
  const navigate = useNavigate()
  const [newGuest] = useState(location.state?.newGuest)
  useEffect(() => {
    if (location.state?.newGuest) navigate(location.pathname + location.search, { replace: true, state: null })
  }, [location, navigate])

  return (
    // Câu hỏi dài hoặc màn hình thấp thì trang dài ra và cuộn được, khu vườn luôn nằm dưới câu hỏi.
    <main className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <GardenScene streak={stats?.streak} />

      {/* Khoảng trống bên dưới ở 768 đến 1023px là chỗ của mặt trời.
          z-10: chữ và nút luôn nằm trên khách đang bay. */}
      <div className="relative z-10 flex-1 px-5 pt-[calc(22px+env(safe-area-inset-top))] md:pt-7.5 md:pr-7 md:pb-64 md:pl-[calc(276px+var(--safe-left))] lg:pb-6">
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
            aria-label={dueIds.length > 0 ? `Thông báo, có ${dueIds.length} thư đã đến ngày mở` : 'Thông báo'}
            className="press-soft relative flex size-11.5 shrink-0 items-center justify-center rounded-full bg-card md:size-12"
          >
            <Icon name="bell" size={22} />
            {/* Viền kem để chấm nâu vẫn rõ trên nền tối. */}
            {dueIds.length > 0 && (
              <span className="absolute top-1.75 right-2 size-3.75 rounded-full border-2 border-cream bg-seal" />
            )}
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

        {/* Số trong mặt trời chỉ là hình, câu này dành cho trình đọc màn hình. */}
        {stats && <p className="sr-only">{stats.streak} ngày liên tiếp.</p>}
        {invitedMonth && <BouquetInvite month={invitedMonth} today={today} />}
        <HomeQuestion today={today} isNight={scene === 'toi'} isNew={Boolean(stats?.isNew)} />
      </div>

      <HomeGarden
        days={days}
        error={error}
        onRetry={reload}
        onDayClick={handleDayClick}
        longest={stats?.longest}
        isNight={scene === 'toi'}
        newGuest={newGuest}
      />
      {openItem && <DayDialog item={openItem} today={today} onClose={() => setOpenDay(null)} />}
    </main>
  )
}
