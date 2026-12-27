// Menu tài khoản, dùng chung cho sidebar và trang chủ trên điện thoại.
// placement: "top" thì menu mở lên trên, "bottom" thì xổ xuống dưới. children là phần nằm trong nút bấm.
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { useMemoriesBadge } from '../lib/MemoriesBadgeContext.jsx'
import { REMINDER_OPEN_DAYS } from '../lib/remindersMath.js'
import { useCloseOutside } from '../lib/useCloseOutside.js'
import { useSignOut } from '../lib/useSignOut.jsx'
import Icon from './Icon.jsx'

// Thêm mục mới thì thêm một dòng ở đây. Mục có "to" là đường dẫn, "signOut" là đăng xuất.
const ITEMS = [
  { label: 'Lịch viết', icon: 'calendar', to: '/lich', mobileOnly: true },
  { label: 'Cửa hàng', icon: 'shop', to: '/cua-hang', mobileOnly: true },
  { label: 'Cây nhắc nhở', icon: 'tree', to: '/nhac-nho', mobileOnly: true },
  { label: 'Tài khoản', icon: 'user', to: '/tai-khoan' },
  { label: 'Cảm xúc của tôi', icon: 'mood', to: '/cam-xuc' },
  { label: 'Đã xóa gần đây', icon: 'trash', to: '/da-xoa' },
  { label: 'Cài đặt', icon: 'settings', to: '/cai-dat' },
  { label: 'Đăng xuất', icon: 'logout', signOut: true },
]

const itemClass =
  'press-soft flex h-11.5 w-full items-center gap-3 rounded-2xl px-3.5 text-left font-medium whitespace-nowrap'

export default function AccountMenu({ placement, className = '', buttonClassName, buttonLabel, buttonGuide, children }) {
  const { writtenCount } = useMemoriesBadge()
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)
  const buttonRef = useRef(null)
  const { startSignOut, signOutDialog } = useSignOut()

  useCloseOutside(open, () => setOpen(false), boxRef)

  function handleKeyDown(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      buttonRef.current.focus()
    }
  }

  // Bấm phím Tab ra khỏi menu thì đóng.
  function handleBlur(event) {
    if (event.relatedTarget && !boxRef.current.contains(event.relatedTarget)) setOpen(false)
  }

  function handleSignOut() {
    setOpen(false)
    buttonRef.current.focus()
    startSignOut()
  }

  return (
    <div className={`relative ${className}`}>
      <div ref={boxRef} onKeyDown={handleKeyDown} onBlur={handleBlur}>
        <button
          ref={buttonRef}
          type="button"
          data-guide={buttonGuide}
          aria-label={buttonLabel}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={buttonClassName}
        >
          {children}
        </button>
        {open && (
          <ul
            // Màn hình thấp thì danh sách cuộn được, không bị cắt mất mục nào.
            className={`absolute z-20 min-w-full overflow-y-auto rounded-3xl border border-line bg-card p-1.5 text-ink shadow-lg ${
              placement === 'top'
                ? 'bottom-full left-0 mb-2 max-h-[calc(100dvh-106px)]'
                : 'top-full right-0 mt-2 max-h-[calc(100dvh-184px)]'
            }`}
          >
            {ITEMS.map(({ label, icon, to, signOut, mobileOnly }) => (
              <li key={label} className={mobileOnly ? 'md:hidden' : ''}>
                {signOut ? (
                  <button type="button" onClick={handleSignOut} className={itemClass}>
                    <Icon name={icon} />
                    {label}
                  </button>
                ) : (
                  <Link to={to} onClick={() => setOpen(false)} className={itemClass}>
                    <Icon name={icon} />
                    {label}
                    {to === '/nhac-nho' && writtenCount !== null && writtenCount < REMINDER_OPEN_DAYS && (
                      <span className="ml-auto text-[13px] font-bold text-ink-soft">
                        {writtenCount}/{REMINDER_OPEN_DAYS}
                      </span>
                    )}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {signOutDialog}
    </div>
  )
}
