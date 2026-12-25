// Menu bên trái, chỉ hiện từ 768px trở lên.
import { Link, NavLink } from 'react-router'
import Icon from './Icon.jsx'

const ITEMS = [
  { to: '/', icon: 'home', label: 'Trang chủ' },
  { to: '/nhat-ky', icon: 'journal', label: 'Nhật ký của tôi' },
  { to: '/cau-hoi', icon: 'question', label: 'Câu hỏi mỗi ngày' },
  { to: '/thu', icon: 'letter', label: 'Thư tương lai' },
  { to: '/lich', icon: 'calendar', label: 'Lịch viết' },
]

// NavLink tự cho biết mục nào đang mở (isActive), mục đó được tô nổi.
function itemClass({ isActive }) {
  const state = isActive ? 'bg-selected font-bold' : 'font-medium hover:bg-selected/60'
  return `flex h-11.5 shrink-0 items-center gap-3 rounded-2xl px-3.5 ${state}`
}

function settingsClass({ isActive }) {
  const state = isActive ? 'bg-selected' : 'hover:bg-selected/60'
  return `mt-auto flex h-13.5 shrink-0 items-center gap-3 rounded-2xl px-2 font-semibold ${state}`
}

export default function Sidebar() {
  return (
    <nav
      aria-label="Menu chính"
      className="fixed inset-y-4 left-[calc(16px+var(--safe-left))] z-10 hidden w-56 flex-col gap-1 overflow-y-auto rounded-[28px] bg-card px-3.5 pt-6 pb-4 md:flex"
    >
      <div className="flex shrink-0 items-center gap-2.5 px-2 pb-4.5 text-lg font-bold">
        <img src="/favicon.svg" alt="" width="36" height="36" />
        Nhật ký
      </div>

      <Link
        to="/nhat-ky/viet"
        className="mb-3.5 flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-brand font-semibold text-on-brand"
      >
        <Icon name="plus" size={18} strokeWidth={2.2} />
        Viết nhật ký
      </Link>

      {ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} className={itemClass}>
          <Icon name={item.icon} />
          {item.label}
        </NavLink>
      ))}

      <NavLink to="/cai-dat" className={settingsClass}>
        <span className="flex size-9 items-center justify-center rounded-full bg-avatar text-on-brand">
          <Icon name="user" />
        </span>
        Cài đặt
      </NavLink>
    </nav>
  )
}
