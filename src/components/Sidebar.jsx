// Menu bên trái, chỉ hiện từ 768px trở lên.
import { Link, NavLink } from 'react-router'
import { useAuth } from '../lib/AuthContext.jsx'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { MEMORIES_OPEN_DAYS } from '../lib/memories.js'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { REMINDER_OPEN_DAYS } from '../lib/remindersMath.js'
import { useSeeds } from '../lib/SeedsContext.jsx'
import AccountMenu from './AccountMenu.jsx'
import Avatar from './Avatar.jsx'
import BrandLogo from './BrandLogo.jsx'
import Icon from './Icon.jsx'
import LetterBadge from './LetterBadge.jsx'
import SeedIcon from './SeedIcon.jsx'

const ITEMS = [
  { to: '/', icon: 'home', label: 'Trang chủ' },
  { to: '/nhat-ky', icon: 'journal', label: 'Nhật ký của tôi' },
  { to: '/cau-hoi', icon: 'question', label: 'Câu hỏi mỗi ngày' },
  { to: '/thu', icon: 'letter', label: 'Thư tương lai' },
  { to: '/lich', icon: 'calendar', label: 'Lịch viết' },
  { to: '/ky-niem', icon: 'memory', label: 'Kỷ niệm' },
  { to: '/nhac-nho', icon: 'tree', label: 'Cây nhắc nhở' },
  { to: '/cua-hang', icon: 'shop', label: 'Cửa hàng' },
]

// NavLink tự cho biết mục nào đang mở (isActive), mục đó được tô nổi.
function itemClass({ isActive }) {
  const state = isActive ? 'bg-selected font-bold' : 'press-soft font-medium'
  return `flex h-10.5 shrink-0 items-center gap-3 rounded-2xl px-3.5 ${state}`
}

export default function Sidebar() {
  const { profile } = useAuth()
  const { dueIds } = useDueLetters()
  const { writtenCount, hasUnseenLookback } = useMemoriesBadge()
  const { seeds } = useSeeds() ?? {}

  return (
    <nav
      aria-label="Menu chính"
      className="fixed inset-y-4 left-[calc(16px+var(--safe-left))] z-10 hidden w-56 flex-col rounded-[28px] bg-card pb-4 md:flex"
    >
      {/* Chỉ phần này cuộn khi màn hình thấp. Menu tài khoản nằm ngoài nên không bị cắt khi mở. */}
      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3.5 pt-6 pb-2">
        <Link
          to="/"
          className="mb-2.5 flex h-11 shrink-0 items-center gap-2.5 rounded-2xl px-2 press-soft"
        >
          <BrandLogo />
        </Link>

        <Link
          to="/nhat-ky/viet"
          className="mb-3.5 flex h-12 shrink-0 items-center justify-center gap-2 press-main rounded-full bg-brand font-semibold text-on-brand"
        >
          <Icon name="plus" size={18} strokeWidth={2.2} />
          Viết nhật ký
        </Link>

        {ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            data-guide={
              item.to === '/thu'
                ? 'nav-letter'
                  : item.to === '/ky-niem'
                    ? 'nav-memory'
                    : item.to === '/nhac-nho'
                      ? 'nav-reminder'
                      : item.to === '/cua-hang'
                        ? 'nav-shop'
                        : undefined
            }
            className={itemClass}
          >
            <Icon name={item.icon} />
            {item.label}
            {item.to === '/thu' && <LetterBadge count={dueIds.length} className="ml-auto" />}
            {item.to === '/ky-niem' && (
              writtenCount !== null && writtenCount < MEMORIES_OPEN_DAYS ? (
                <span className="ml-auto text-[13px] font-bold text-ink-soft">
                  {writtenCount}/{MEMORIES_OPEN_DAYS}
                </span>
              ) : hasUnseenLookback ? (
                <span className="ml-auto size-2.25 rounded-full bg-seal" aria-label="có bài của ngày này" />
              ) : null
            )}
            {item.to === '/nhac-nho' && writtenCount !== null && writtenCount < REMINDER_OPEN_DAYS && (
              <span className="ml-auto text-[13px] font-bold text-ink-soft">
                {writtenCount}/{REMINDER_OPEN_DAYS}
              </span>
            )}
            {item.to === '/cua-hang' && (
              <span
                aria-label={seeds === null || seeds === undefined ? 'Chưa tải được số hạt giống' : `${seeds} hạt giống`}
                className="ml-auto inline-flex items-center gap-1 text-[13px] font-bold text-ink"
              >
                <SeedIcon size={14} />
                {seeds === null || seeds === undefined ? '–' : seeds}
              </span>
            )}
          </NavLink>
        ))}
      </div>

      <AccountMenu
        placement="top"
        className="mx-3.5"
        buttonClassName="press-soft flex h-13.5 w-full items-center gap-3 rounded-2xl px-2 text-left font-semibold aria-expanded:bg-selected"
      >
        <Avatar profile={profile} className="size-9" />
        <span className="truncate">{profile.display_name}</span>
      </AccountMenu>
    </nav>
  )
}
