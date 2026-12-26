// Menu dưới, chỉ hiện trên màn hình hẹp hơn 768px.
import { Link, NavLink } from 'react-router'
import { useDueLetters } from '../lib/DueLettersContext.jsx'
import { MEMORIES_OPEN_DAYS } from '../lib/memories.js'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import Icon from './Icon.jsx'
import LetterBadge from './LetterBadge.jsx'

function NavItem({ to, icon, label, dataGuide, children }) {
  return (
    <NavLink
      to={to}
      data-guide={dataGuide}
      className={({ isActive }) =>
        `flex min-h-13 flex-1 flex-col items-center justify-center gap-0.75 text-xs whitespace-nowrap ${
          isActive ? 'font-bold text-ink' : 'font-medium text-ink-soft'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span className="relative">
            <Icon name={icon} size={22} strokeWidth={isActive ? 2.3 : 1.8} />
            {children}
          </span>
          {label}
        </>
      )}
    </NavLink>
  )
}

export default function BottomNav() {
  const { dueIds } = useDueLetters()
  const { writtenCount, hasUnseenLookback } = useMemoriesBadge()
  const lockedMemories = writtenCount !== null && writtenCount < MEMORIES_OPEN_DAYS

  return (
    // env(safe-area-inset-bottom) là chỗ thanh vuốt ở đáy màn hình iPhone.
    <nav
      aria-label="Menu chính"
      className="fixed inset-x-0 bottom-0 z-10 flex items-center gap-1 rounded-t-[26px] bg-card px-3.5 pt-2.5 pb-[calc(16px+env(safe-area-inset-bottom))] md:hidden"
    >
      <NavItem to="/" icon="home" label="Trang chủ" />
      <NavItem to="/nhat-ky" icon="journal" label="Nhật ký" />
      <Link
        to="/nhat-ky/viet"
        title="Viết nhật ký"
        aria-label="Viết nhật ký"
        className="flex size-14 shrink-0 items-center justify-center press-main rounded-full bg-brand text-on-brand"
      >
        <Icon name="plus" size={24} strokeWidth={2.2} />
      </Link>
      <NavItem to="/thu" icon="letter" label="Thư" dataGuide="nav-letter">
        <LetterBadge count={dueIds.length} compact className="absolute -top-1.5 -right-2.5" />
      </NavItem>
      <NavItem to="/ky-niem" icon="memory" dataGuide="nav-memory" label={lockedMemories ? `${writtenCount}/${MEMORIES_OPEN_DAYS}` : 'Kỷ niệm'}>
        {!lockedMemories && hasUnseenLookback && (
          <span
            aria-label="có bài của ngày này"
            className="absolute -top-0.75 -right-1.5 size-2.25 rounded-full bg-seal"
          />
        )}
      </NavItem>
    </nav>
  )
}
