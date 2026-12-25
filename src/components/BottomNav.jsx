// Menu dưới, chỉ hiện trên màn hình hẹp hơn 768px.
import { Link, NavLink } from 'react-router'
import Icon from './Icon.jsx'

function NavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex min-h-13 flex-1 flex-col items-center justify-center gap-0.75 text-xs whitespace-nowrap ${
          isActive ? 'font-bold text-ink' : 'font-medium text-ink-soft'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon name={icon} size={22} strokeWidth={isActive ? 2.3 : 1.8} />
          {label}
        </>
      )}
    </NavLink>
  )
}

export default function BottomNav() {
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
        aria-label="Viết nhật ký"
        className="flex size-14 shrink-0 items-center justify-center press-main rounded-full bg-brand text-on-brand"
      >
        <Icon name="plus" size={24} strokeWidth={2.2} />
      </Link>
      <NavItem to="/thu" icon="letter" label="Thư" />
      <NavItem to="/lich" icon="calendar" label="Lịch" />
    </nav>
  )
}
